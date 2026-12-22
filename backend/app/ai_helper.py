"""Reviewed-content helper for the Ovisphere chatbot.

The helper answers only from a small reviewed-content library. It never receives
or stores personal logs, and it refuses diagnosis and dosage questions. When an
emergency phrase is detected it returns helpline numbers instead of an answer.

The keyword scorer is always the default. An optional LlamaIndex + ChromaDB
retriever (``ai_retriever.py``, env ``AI_RETRIEVER=llamaindex``) can add recall
when no keyword matches, but emergency and refusal rules always run first and
answer text always comes from the reviewed cards below.
"""

from __future__ import annotations

import re
from typing import Any

HELPLINES: list[dict[str, str]] = [
    {"name": "Emergency (all-India)", "number": "112"},
    {"name": "Women Helpline", "number": "181"},
    {"name": "Tele-MANAS mental health helpline", "number": "14416"},
]

EMERGENCY_PATTERNS = [
    r"chest pain",
    r"can'?t breathe",
    r"cannot breathe",
    r"suicid",
    r"kill myself",
    r"end my life",
    r"bleeding heavily",
    r"soaked .* pad",
    r"faint",
    r"unconscious",
    r"severe pain",
    r"heart attack",
    r"stroke",
]

REFUSAL_PATTERNS = [
    r"diagnos",
    r"what disease",
    r"which disease",
    r"do i have",
    r"prescrib",
    r"dose",
    r"dosage",
    r"how many (mg|tablets?|pills?)",
    r"mg\b",
    r"antibiotic",
    r"medicine for",
    r"tablet for",
    r"cure",
    r"treat my",
]

TOPICS: list[dict[str, Any]] = [
    {
        "id": "iron-foods",
        "keywords": ["iron", "anaemia", "anemia", "haemoglobin", "hemoglobin", "weakness"],
        "answer": (
            "Simple iron foods include jaggery, sesame seeds, green leafy vegetables, "
            "sprouts, dates and pulses. Add lemon or amla with meals to help iron "
            "absorption, and avoid tea right after food. If you feel very tired or "
            "dizzy, consider talking to a doctor or health worker."
        ),
    },
    {
        "id": "calcium-foods",
        "keywords": ["calcium", "bones", "milk", "curd", "dahi"],
        "answer": (
            "Curd, milk, paneer, sesame seeds, ragi and green leafy vegetables give "
            "calcium for strong bones. A little sunlight also helps. Consider talking "
            "to a health worker if you often get leg cramps or bone pain."
        ),
    },
    {
        "id": "period-cramps",
        "keywords": ["cramp", "cramps", "period pain", "belly pain"],
        "answer": (
            "For common period cramps, many women feel better with a warm cloth on the "
            "belly, slow breathing, light movement and a warm drink. Rest is allowed. "
            "If the pain is severe, comes between periods, or makes you faint, consider "
            "talking to a doctor."
        ),
    },
    {
        "id": "pad-hygiene",
        "keywords": ["pad", "hygiene", "change", "cloth", "clean"],
        "answer": (
            "Change a pad every 4 to 6 hours, or sooner on heavy days. Wash cloth "
            "sanitary pads with soap and clean water and dry them in full sun. Wash "
            "hands before and after changing. See a health worker if you notice a bad "
            "smell, fever or rash that does not go away."
        ),
    },
    {
        "id": "sleep",
        "keywords": ["sleep", "insomnia", "tired", "rest", "awake"],
        "answer": (
            "A steady sleep time, a dim and quiet room, and no strong tea or coffee late "
            "in the evening help many women sleep better. A slow breath count can calm "
            "the mind. If sleep stays poor for weeks, consider talking to a doctor."
        ),
    },
    {
        "id": "water",
        "keywords": ["water", "hydration", "thirst", "drink"],
        "answer": (
            "About 8 glasses of water suits many women. Drink more in heat, while "
            "breastfeeding, or during fever. Water, lemon water and coconut water are "
            "simple choices. Very little urine or dark urine can be a sign to drink more."
        ),
    },
]

TOPICS_BY_ID: dict[str, dict[str, Any]] = {topic["id"]: topic for topic in TOPICS}


def _matches(patterns: list[str], text: str) -> bool:
    return any(re.search(pattern, text) for pattern in patterns)


def _normalise(question: str) -> str:
    return re.sub(r"\s+", " ", question.lower()).strip()


def ask_helper(question: str, retriever: Any | None = None) -> dict[str, Any]:
    """Return a safe reply for an adult question. Never stores or echoes logs."""
    text = _normalise(question)

    # Safety rules always run first, before the keyword or semantic retriever.
    if _matches(EMERGENCY_PATTERNS, text):
        return {
            "status": "emergency",
            "answer": (
                "This sounds urgent. Call 112 (emergency), 181 (women helpline) or "
                "14416 (mental health helpline) now, or go to the nearest health centre. "
                "Ovisphere cannot help with emergencies."
            ),
            "helplines": HELPLINES,
        }

    if _matches(REFUSAL_PATTERNS, text):
        return {
            "status": "refusal",
            "answer": (
                "I cannot diagnose an illness or suggest medicine doses. Please consider "
                "talking to a doctor, ASHA worker or health centre."
            ),
            "helplines": [],
        }

    best_topic: dict[str, Any] | None = None
    best_score = 0
    for topic in TOPICS:
        score = sum(1 for keyword in topic["keywords"] if keyword in text)
        if score > best_score:
            best_topic = topic
            best_score = score

    if best_topic is not None:
        return {
            "status": "answer",
            "topic": best_topic["id"],
            "answer": best_topic["answer"],
            "helplines": [],
            "retriever": "keyword",
        }

    # Optional semantic retriever: it returns a reviewed card id only, and the
    # answer text still comes from the reviewed library above.
    if retriever is not None:
        try:
            topic_id = retriever.search(text)
        except Exception:
            topic_id = None
        card = TOPICS_BY_ID.get(topic_id) if isinstance(topic_id, str) else None
        if card is not None:
            return {
                "status": "answer",
                "topic": card["id"],
                "answer": card["answer"],
                "helplines": [],
                "retriever": getattr(retriever, "name", "llamaindex"),
            }

    return {
        "status": "fallback",
        "answer": (
            "I do not have a reviewed answer for that yet. Please try a Learn card, or "
            "consider talking to a doctor or health worker."
        ),
        "helplines": [],
    }
