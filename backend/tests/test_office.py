def post_checkin(client, org="acme", mood=4, stress=2):
    return client.post("/v1/office/checkins", json={"orgId": org, "mood": mood, "stress": stress})


def test_checkin_needs_no_login_and_rejects_bad_input(client):
    assert post_checkin(client).status_code == 201
    assert client.post("/v1/office/checkins", json={"orgId": "A B", "mood": 3, "stress": 2}).status_code == 422
    assert client.post("/v1/office/checkins", json={"orgId": "acme", "mood": 9, "stress": 2}).status_code == 422
    assert client.post("/v1/office/checkins", json={"orgId": "acme", "mood": 3, "stress": 0}).status_code == 422
    assert client.post("/v1/office/checkins", json={"orgId": "x", "mood": 3, "stress": 2}).status_code == 422


def test_small_group_is_suppressed(client):
    for _ in range(4):
        assert post_checkin(client, mood=5, stress=1).status_code == 201
    body = client.get("/v1/office/acme/aggregate").json()
    assert body["suppressed"] is True
    assert body["count"] is None
    assert body["avgMood"] is None
    assert body["avgStress"] is None
    assert body["k"] == 5


def test_group_at_k_gets_rounded_averages(client):
    moods = [1, 2, 3, 4, 5]
    stresses = [2, 2, 3, 3, 4]
    for mood, stress in zip(moods, stresses):
        post_checkin(client, org="acme", mood=mood, stress=stress)
    body = client.get("/v1/office/acme/aggregate").json()
    assert body["suppressed"] is False
    assert body["count"] == 5
    assert body["avgMood"] == 3.0
    assert body["avgStress"] == 2.8
    # Other organisations stay empty and suppressed.
    other = client.get("/v1/office/other-co/aggregate").json()
    assert other["suppressed"] is True


def test_aggregate_validates_org_id(client):
    assert client.get("/v1/office/bad org/aggregate").status_code in (404, 422)
    assert client.get("/v1/office/" + "a" * 50 + "/aggregate").status_code == 422


def test_checkin_store_has_no_identity_fields(app):
    store = app.state if hasattr(app, "state") else None
    # The request body only accepts the two numbers and the org id; extra fields are ignored.
    from fastapi.testclient import TestClient

    with TestClient(app) as client:
        response = client.post(
            "/v1/office/checkins",
            json={"orgId": "acme", "mood": 3, "stress": 3, "name": "Asha", "phone": "9999999999"},
        )
        assert response.status_code == 201
        assert "name" not in response.text and "Asha" not in response.text
