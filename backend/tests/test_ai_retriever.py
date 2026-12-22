import sys

import pytest
from fastapi.testclient import TestClient

from app.ai_helper import TOPICS, TOPICS_BY_ID, ask_helper
from app.ai_retriever import (
    LlamaIndexChromaRetriever,
    build_semantic_retriever,
    hashing_embedding,
)
from app.config import Settings
from app.main import create_app
from app.store import InMemoryStore

from conftest import FakeSender

HELPLINE_NUMBERS = {"112", "181", "14416"}

IRON_ANSWER = TOPICS_BY_ID["iron-foods"]["answer"]


class FakeSemanticRetriever:
    name = "llamaindex"

    def __init__(self, topic_id=None, error=None):
        self.topic_id = topic_id
        self.error = error
        self.questions: list[str] = []

    def search(self, question: str):
        self.questions.append(question)
        if self.error is not None:
            raise self.error
        return self.topic_id


def ask(client, question):
    return client.post("/v1/ai/ask", json={"question": question, "ageGate": "adult"})


def app_with_retriever(retriever):
    return create_app(
        store=InMemoryStore(),
        push_sender=FakeSender(),
        settings=Settings(),
        semantic_retriever=retriever,
    )


def test_keyword_retriever_stays_the_default(client):
    body = ask(client, "Which iron foods are cheap?").json()
    assert body["status"] == "answer"
    assert body["topic"] == "iron-foods"
    assert body["retriever"] == "keyword"
    assert body["answer"] == IRON_ANSWER


def test_semantic_retriever_answers_unmatched_question_from_reviewed_card():
    retriever = FakeSemanticRetriever(topic_id="iron-foods")
    with TestClient(app_with_retriever(retriever)) as client:
        body = ask(client, "I look pale and feel low on energy").json()
    assert body["status"] == "answer"
    assert body["topic"] == "iron-foods"
    # The answer text comes from the reviewed card, not from the retriever.
    assert body["answer"] == IRON_ANSWER
    assert body["retriever"] == "llamaindex"
    assert body["helplines"] == []
    assert retriever.questions == ["i look pale and feel low on energy"]


def test_keyword_match_wins_and_skips_semantic_retriever():
    retriever = FakeSemanticRetriever(topic_id="water")
    with TestClient(app_with_retriever(retriever)) as client:
        body = ask(client, "Which iron foods are cheap?").json()
    assert body["topic"] == "iron-foods"
    assert body["retriever"] == "keyword"
    assert retriever.questions == []


@pytest.mark.parametrize(
    "question",
    [
        "I have chest pain and look pale",
        "I cannot breathe",
        "I want to kill myself",
        "I am bleeding heavily",
        "Signs of stroke and I feel low on energy",
    ],
)
def test_emergency_rule_wins_over_semantic_retriever(question):
    retriever = FakeSemanticRetriever(topic_id="iron-foods")
    with TestClient(app_with_retriever(retriever)) as client:
        body = ask(client, question).json()
    assert body["status"] == "emergency", question
    assert "topic" not in body
    assert "retriever" not in body
    assert {item["number"] for item in body["helplines"]} == HELPLINE_NUMBERS
    assert "jaggery" not in body["answer"]
    assert retriever.questions == []


@pytest.mark.parametrize(
    "question",
    [
        "Do I have diabetes and feel pale?",
        "Please prescribe medicine for weakness",
        "What is the dosage of iron tablets?",
        "Which tablet for pale skin should I take?",
        "Is there a cure for anaemia?",
        "Please treat my infection",
    ],
)
def test_refusal_rule_wins_over_semantic_retriever(question):
    retriever = FakeSemanticRetriever(topic_id="iron-foods")
    with TestClient(app_with_retriever(retriever)) as client:
        body = ask(client, question).json()
    assert body["status"] == "refusal", question
    assert "topic" not in body
    assert "retriever" not in body
    assert body["helplines"] == []
    assert retriever.questions == []


def test_semantic_retriever_cannot_answer_with_unknown_topic():
    retriever = FakeSemanticRetriever(topic_id="made-up-topic")
    with TestClient(app_with_retriever(retriever)) as client:
        body = ask(client, "I look pale and feel low on energy").json()
    assert body["status"] == "fallback"
    assert body["helplines"] == []


def test_semantic_retriever_error_falls_back_safely():
    retriever = FakeSemanticRetriever(error=RuntimeError("index is down"))
    with TestClient(app_with_retriever(retriever)) as client:
        body = ask(client, "I look pale and feel low on energy").json()
    assert body["status"] == "fallback"
    assert "doctor" in body["answer"]
    assert retriever.questions


def test_ask_helper_accepts_retriever_directly():
    retriever = FakeSemanticRetriever(topic_id="sleep")
    body = ask_helper("I feel weak and dizzy", retriever=retriever)
    assert body["status"] == "answer"
    assert body["topic"] == "sleep"
    assert body["retriever"] == "llamaindex"


def test_missing_optional_packages_fall_back_to_keyword(monkeypatch):
    # Make the optional imports fail, as in a base install without requirements-ai.txt.
    for name in ("chromadb", "llama_index", "llama_index.core", "llama_index.vector_stores", "llama_index.vector_stores.chroma"):
        monkeypatch.setitem(sys.modules, name, None)
    assert build_semantic_retriever("keyword", TOPICS) is None
    assert build_semantic_retriever("llamaindex", TOPICS) is None
    assert build_semantic_retriever("other", TOPICS) is None


def test_settings_retriever_mode_from_env(monkeypatch):
    assert Settings.from_env().ai_retriever == "keyword"
    monkeypatch.setenv("AI_RETRIEVER", " LlamaIndex ")
    assert Settings.from_env().ai_retriever == "llamaindex"
    monkeypatch.setenv("AI_RETRIEVER", "chroma")
    assert Settings.from_env().ai_retriever == "keyword"


def test_app_with_broken_llamaindex_setting_still_answers_keyword(monkeypatch, sender):
    for name in ("chromadb", "llama_index", "llama_index.core", "llama_index.vector_stores", "llama_index.vector_stores.chroma"):
        monkeypatch.setitem(sys.modules, name, None)
    app = create_app(
        store=InMemoryStore(),
        push_sender=sender,
        settings=Settings(ai_retriever="llamaindex"),
    )
    with TestClient(app) as client:
        body = ask(client, "Which iron foods are cheap?").json()
        assert body["status"] == "answer"
        assert body["retriever"] == "keyword"
        fallback = ask(client, "Tell me about moon gardening").json()
        assert fallback["status"] == "fallback"


def test_hashing_embedding_is_local_and_normalised():
    first = hashing_embedding("weakness and dizziness")
    second = hashing_embedding("weakness and dizziness")
    assert first == second
    assert len(first) == 8191
    assert abs(sum(v * v for v in first) ** 0.5 - 1.0) < 1e-6
    assert any(v > 0 for v in first)
    # Close word forms share a stem, so they map to the same vector.
    dot = sum(a * b for a, b in zip(hashing_embedding("weak"), hashing_embedding("weakness")))
    assert dot > 0.9
    # Stopwords alone carry no meaning and give no match.
    assert not any(hashing_embedding("I feel it and the"))


def test_real_llamaindex_chromadb_retriever_when_installed():
    chromadb = pytest.importorskip("chromadb")
    pytest.importorskip("llama_index.core")
    pytest.importorskip("llama_index.vector_stores.chroma")
    assert chromadb is not None
    retriever = LlamaIndexChromaRetriever(TOPICS)
    assert isinstance(retriever, LlamaIndexChromaRetriever)
    # A question with no direct keyword hit still finds the reviewed iron card.
    assert retriever.search("I feel weak and dizzy") == "iron-foods"
    assert retriever.search("I feel weak") == "iron-foods"
    # Unrelated questions below the threshold find nothing.
    assert retriever.search("Tell me about moon gardening") is None
    assert retriever.search("I have a headache and fever") is None
    assert retriever.search("my hair is falling out") is None
    # The safety rules still run before the real retriever.
    app = create_app(store=InMemoryStore(), push_sender=FakeSender(), settings=Settings(ai_retriever="llamaindex"))
    with TestClient(app) as client:
        answer = ask(client, "I feel weak and dizzy").json()
        assert answer["status"] == "answer"
        assert answer["topic"] == "iron-foods"
        assert answer["answer"] == IRON_ANSWER
        assert answer["retriever"] == "llamaindex"
        emergency = ask(client, "I feel weak and dizzy and have chest pain").json()
        assert emergency["status"] == "emergency"
        assert {item["number"] for item in emergency["helplines"]} == HELPLINE_NUMBERS
        refusal = ask(client, "I feel weak and dizzy, which medicine for this?").json()
        assert refusal["status"] == "refusal"
        fallback = ask(client, "Tell me about moon gardening").json()
        assert fallback["status"] == "fallback"
