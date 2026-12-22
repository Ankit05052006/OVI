

def test_answers_from_reviewed_library(client):
    res = client.post("/v1/ai/ask", json={"question": "Which iron foods are cheap?", "ageGate": "adult"})
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "answer"
    assert body["topic"] == "iron-foods"
    assert "jaggery" in body["answer"]
    assert body["helplines"] == []


def test_refuses_diagnosis_and_dosage(client):
    for question in ["Do I have diabetes?", "How many mg of iron tablet should I take?", "medicine for headache"]:
        res = client.post("/v1/ai/ask", json={"question": question, "ageGate": "adult"})
        assert res.status_code == 200
        assert res.json()["status"] == "refusal"
        assert "doctor" in res.json()["answer"]


def test_emergency_returns_helplines(client):
    res = client.post("/v1/ai/ask", json={"question": "I have chest pain and cannot breathe", "ageGate": "adult"})
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "emergency"
    numbers = [item["number"] for item in body["helplines"]]
    assert "112" in numbers
    assert "14416" in numbers


def test_fallback_when_no_reviewed_answer(client):
    res = client.post("/v1/ai/ask", json={"question": "Tell me about moon gardening", "ageGate": "adult"})
    assert res.status_code == 200
    assert res.json()["status"] == "fallback"


def test_adult_gate_and_no_extra_fields(client):
    minor = client.post("/v1/ai/ask", json={"question": "iron foods", "ageGate": "minor"})
    assert minor.status_code == 422
    # Personal logs sent by mistake are dropped and never echoed back.
    res = client.post(
        "/v1/ai/ask",
        json={"question": "iron foods", "ageGate": "adult", "logs": [{"period": "2026-12-01"}], "note": "secret"},
    )
    assert res.status_code == 200
    assert "period" not in res.text
    assert "secret" not in res.text


def test_short_question_rejected(client):
    res = client.post("/v1/ai/ask", json={"question": "hi", "ageGate": "adult"})
    assert res.status_code == 422
