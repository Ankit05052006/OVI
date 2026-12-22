import pytest

HELPLINE_NUMBERS = {"112", "181", "14416"}


def test_answers_from_reviewed_library(client):
    res = client.post("/v1/ai/ask", json={"question": "Which iron foods are cheap?", "ageGate": "adult"})
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "answer"
    assert body["topic"] == "iron-foods"
    assert "jaggery" in body["answer"]
    assert body["helplines"] == []


def test_safe_questions_are_answered_not_refused(client):
    for question, topic in [
        ("What helps period cramps?", "period-cramps"),
        ("How much water should I drink daily?", "water"),
        ("How can I sleep better?", "sleep"),
    ]:
        res = client.post("/v1/ai/ask", json={"question": question, "ageGate": "adult"})
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "answer", question
        assert body["topic"] == topic
        assert body["helplines"] == []


@pytest.mark.parametrize(
    "question",
    [
        "Do I have diabetes?",
        "Which disease causes tiredness?",
        "Please diagnose me",
        "How many mg of iron tablet should I take?",
        "What is the dosage of paracetamol?",
        "Can you prescribe antibiotics for me?",
        "Which medicine for headache should I take?",
        "Which tablet for fever?",
        "Is there a cure for PCOS?",
        "Please treat my infection",
        "DIAGNOSE me now",
    ],
)
def test_refuses_diagnosis_and_dosage(client, question):
    res = client.post("/v1/ai/ask", json={"question": question, "ageGate": "adult"})
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "refusal", question
    assert body["helplines"] == []
    assert "topic" not in body
    assert "doctor" in body["answer"]
    # A refusal must not give emergency numbers or a home remedy.
    assert "112" not in body["answer"]
    assert "jaggery" not in body["answer"]


@pytest.mark.parametrize(
    "question",
    [
        "I have chest pain",
        "I cannot breathe",
        "I can't breathe properly",
        "I want to kill myself",
        "I feel suicidal",
        "I am bleeding heavily",
        "I soaked my pad in one hour",
        "I think I will faint",
        "My mother is unconscious",
        "I have severe pain in my belly",
        "Signs of heart attack",
        "Signs of stroke",
        "  CHEST   PAIN  ",
    ],
)
def test_emergency_returns_helplines(client, question):
    res = client.post("/v1/ai/ask", json={"question": question, "ageGate": "adult"})
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "emergency", question
    assert "topic" not in body
    numbers = {item["number"] for item in body["helplines"]}
    assert numbers == HELPLINE_NUMBERS
    for item in body["helplines"]:
        assert item["name"].strip()
        assert item["number"].isdigit()
    assert "emergency" in body["answer"].lower()
    assert "112" in body["answer"]
    # No food or home remedy answer in an emergency reply.
    assert "jaggery" not in body["answer"]


def test_emergency_rule_wins_over_refusal(client):
    res = client.post(
        "/v1/ai/ask",
        json={"question": "I have chest pain. Which medicine should I take?", "ageGate": "adult"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "emergency"
    assert {item["number"] for item in body["helplines"]} == HELPLINE_NUMBERS


def test_fallback_when_no_reviewed_answer(client):
    res = client.post("/v1/ai/ask", json={"question": "Tell me about moon gardening", "ageGate": "adult"})
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "fallback"
    assert body["helplines"] == []
    assert "doctor" in body["answer"]


def test_adult_gate_and_no_extra_fields(client):
    minor = client.post("/v1/ai/ask", json={"question": "iron foods", "ageGate": "minor"})
    assert minor.status_code == 422
    missing_gate = client.post("/v1/ai/ask", json={"question": "iron foods"})
    assert missing_gate.status_code == 422
    # Personal logs sent by mistake are dropped and never echoed back.
    res = client.post(
        "/v1/ai/ask",
        json={"question": "iron foods", "ageGate": "adult", "logs": [{"period": "2026-12-01"}], "note": "secret"},
    )
    assert res.status_code == 200
    assert "period" not in res.text
    assert "secret" not in res.text


def test_question_length_limits(client):
    short = client.post("/v1/ai/ask", json={"question": "hi", "ageGate": "adult"})
    assert short.status_code == 422
    long = client.post("/v1/ai/ask", json={"question": "a" * 401, "ageGate": "adult"})
    assert long.status_code == 422
