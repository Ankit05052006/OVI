"""Optional semantic retriever for /v1/ai/ask.

The default retriever is the keyword scorer in ``ai_helper.py``. When
``AI_RETRIEVER=llamaindex`` and the optional packages are installed
(``backend/requirements-ai.txt``), the reviewed health cards are indexed in an
in-memory ChromaDB collection through LlamaIndex. Embeddings are computed
locally with a small hashing function over stemmed words, so no external model,
API key or network call is used. Nothing is written to disk.

Safety rules stay first: ``ai_helper.ask_helper`` checks emergency and refusal
patterns before any retriever runs. A retriever returns a reviewed card id
only; the answer text always comes from ``ai_helper.TOPICS``. A question with
too little overlap with every card falls through to the normal fallback.
"""

from __future__ import annotations

import hashlib
import re
import uuid
from typing import Any, Protocol

RETRIEVER_MODES = ("keyword", "llamaindex", "chroma")
# A large prime keeps unrelated words from landing in the same hashed bucket.
EMBEDDING_DIM = 8191
# Stemmed word overlap needed before a card counts as a match. A single shared
# content word on a short question is around 0.15 to 0.35; unrelated text is 0.
SIMILARITY_THRESHOLD = 0.15
TOP_K = 3
COLLECTION_NAME = "ovisphere_health_cards"

STOPWORDS = frozenset(
    {
        "a", "about", "am", "an", "and", "any", "are", "as", "at", "be", "been", "but", "by",
        "can", "could", "did", "do", "does", "feel", "feels", "feeling", "for", "from", "get",
        "gets", "getting", "had", "has", "have", "he", "help", "her", "his", "how", "i", "if",
        "in", "is", "it", "its", "many", "me", "much", "my", "no", "not", "of", "on", "or",
        "please", "she", "should", "some", "tell", "that", "the", "their", "them", "then",
        "there", "these", "they", "this", "those", "to", "us", "was", "we", "were", "what",
        "when", "where", "which", "who", "why", "with", "would", "you", "your",
    }
)
SINGLE_SUFFIXES = ("ness", "ing", "ed", "es", "s", "y")
MIN_STEM = 3


class SemanticRetriever(Protocol):
    name: str

    def search(self, question: str) -> str | None:
        """Return a reviewed topic id for the question, or None."""


def _stem(token: str) -> str:
    """Small suffix stripper so close word forms match (weak / weakness, cramps / cramping)."""
    for suffix in SINGLE_SUFFIXES:
        if token.endswith(suffix) and len(token) - len(suffix) >= MIN_STEM:
            return token[: -len(suffix)]
    return token


def _tokens(text: str) -> list[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return [_stem(word) for word in words if word not in STOPWORDS]


def hashing_embedding(text: str, dim: int = EMBEDDING_DIM) -> list[float]:
    """Local bag-of-words embedding of stemmed content words in a hashed space."""
    vector = [0.0] * dim
    for token in _tokens(text):
        index = int(hashlib.sha256(token.encode("utf-8")).hexdigest()[:8], 16) % dim
        vector[index] += 1.0
    norm = sum(value * value for value in vector) ** 0.5
    if norm == 0:
        return vector
    return [value / norm for value in vector]


def _cosine(first: list[float], second: list[float]) -> float:
    return sum(a * b for a, b in zip(first, second))


def card_text(topic: dict[str, Any]) -> str:
    """Text indexed for one reviewed card: card id and reviewed keywords only."""
    return f"{topic['id'].replace('-', ' ')} {' '.join(topic['keywords'])}"


def _build_hashing_embedding_class():
    try:
        from llama_index.core.embeddings import BaseEmbedding
    except ImportError:
        from llama_index.embeddings.base import BaseEmbedding  # older llama-index-core

    class OvisphereHashingEmbedding(BaseEmbedding):
        @classmethod
        def class_name(cls) -> str:
            return "OvisphereHashingEmbedding"

        def _get_query_embedding(self, query: str) -> list[float]:
            return hashing_embedding(query)

        async def _aget_query_embedding(self, query: str) -> list[float]:
            return hashing_embedding(query)

        def _get_text_embedding(self, text: str) -> list[float]:
            return hashing_embedding(text)

        async def _aget_text_embedding(self, text: str) -> list[float]:
            return hashing_embedding(text)

        def _get_text_embeddings(self, texts: list[str]) -> list[list[float]]:
            return [hashing_embedding(text) for text in texts]

    return OvisphereHashingEmbedding


class LlamaIndexChromaRetriever:
    """LlamaIndex retriever over an in-memory ChromaDB collection of reviewed cards."""

    name = "llamaindex"

    def __init__(
        self,
        topics: list[dict[str, Any]],
        min_score: float = SIMILARITY_THRESHOLD,
        top_k: int = TOP_K,
    ) -> None:
        # Imports are inside the class use so the API runs without the extra packages.
        import chromadb  # type: ignore[import-not-found]
        from llama_index.core import Document, StorageContext, VectorStoreIndex  # type: ignore[import-not-found]
        from llama_index.vector_stores.chroma import ChromaVectorStore  # type: ignore[import-not-found]

        embedding_class = _build_hashing_embedding_class()
        client = chromadb.EphemeralClient()
        # Chroma's in-memory client is shared per process, so each retriever gets
        # its own collection name to allow rebuilds and tests in one process.
        collection = client.create_collection(
            name=f"{COLLECTION_NAME}_{uuid.uuid4().hex[:12]}",
            metadata={"hnsw:space": "cosine"},
        )
        vector_store = ChromaVectorStore(chroma_collection=collection)
        storage_context = StorageContext.from_defaults(vector_store=vector_store)
        documents = [
            Document(text=card_text(topic), id_=topic["id"], metadata={"topic": topic["id"]})
            for topic in topics
        ]
        self._index = VectorStoreIndex.from_documents(
            documents,
            storage_context=storage_context,
            embed_model=embedding_class(),
            show_progress=False,
        )
        self._retriever = self._index.as_retriever(similarity_top_k=top_k)
        self._known_ids = {topic["id"] for topic in topics}
        self._card_vectors = {topic["id"]: hashing_embedding(card_text(topic)) for topic in topics}
        self._min_score = min_score

    def search(self, question: str) -> str | None:
        try:
            nodes = self._retriever.retrieve(question)
        except Exception:
            return None
        query_vector = hashing_embedding(question)
        best_id: str | None = None
        best_score = 0.0
        for node in nodes or []:
            source = getattr(node, "node", node)
            metadata = getattr(node, "metadata", None) or getattr(source, "metadata", None) or {}
            topic_id = metadata.get("topic")
            if topic_id not in self._known_ids:
                continue
            # Re-score with the known local cosine so the threshold does not
            # depend on how a LlamaIndex or ChromaDB version scales scores.
            score = _cosine(query_vector, self._card_vectors[topic_id])
            if score > best_score:
                best_score = score
                best_id = topic_id
        if best_id is not None and best_score >= self._min_score:
            return best_id
        return None


def build_semantic_retriever(mode: str, topics: list[dict[str, Any]]) -> SemanticRetriever | None:
    """Build the optional retriever. Returns None (keyword only) when it is off or missing."""
    if mode not in ("llamaindex", "chroma"):
        return None
    try:
        return LlamaIndexChromaRetriever(topics)
    except Exception:
        # Missing package or index error must not break /v1/ai/ask. Fall back to keywords.
        return None
