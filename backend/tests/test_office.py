from app.config import Settings


def post_checkin(client, org="acme", mood=4, stress=2):
    return client.post("/v1/office/checkins", json={"orgId": org, "mood": mood, "stress": stress})


def aggregate(client, org="acme"):
    return client.get(f"/v1/office/{org}/aggregate")


AGGREGATE_KEYS = {"orgId", "suppressed", "k", "count", "avgMood", "avgStress"}


def test_checkin_needs_no_login_and_rejects_bad_input(client):
    assert post_checkin(client).status_code == 201
    assert client.post("/v1/office/checkins", json={"orgId": "A B", "mood": 3, "stress": 2}).status_code == 422
    assert client.post("/v1/office/checkins", json={"orgId": "acme", "mood": 9, "stress": 2}).status_code == 422
    assert client.post("/v1/office/checkins", json={"orgId": "acme", "mood": 3, "stress": 0}).status_code == 422
    assert client.post("/v1/office/checkins", json={"orgId": "x", "mood": 3, "stress": 2}).status_code == 422


def test_default_k_anonymity_is_20_with_a_floor(monkeypatch):
    assert Settings().k_anonymity == 20
    monkeypatch.setenv("OFFICE_K_ANONYMITY", "5")
    assert Settings.from_env().k_anonymity == 20
    monkeypatch.setenv("OFFICE_K_ANONYMITY", "25")
    assert Settings.from_env().k_anonymity == 25


def test_small_group_is_suppressed(client):
    for _ in range(19):
        assert post_checkin(client, mood=5, stress=1).status_code == 201
    body = aggregate(client).json()
    assert body["suppressed"] is True
    assert body["count"] is None
    assert body["avgMood"] is None
    assert body["avgStress"] is None
    assert body["k"] == 20


def test_group_at_k_gets_rounded_averages(client):
    moods = [1, 2, 3, 4, 5] * 4
    stresses = [2, 2, 3, 3, 4] * 4
    for mood, stress in zip(moods, stresses):
        assert post_checkin(client, org="acme", mood=mood, stress=stress).status_code == 201
    body = aggregate(client).json()
    assert body["suppressed"] is False
    assert body["count"] == 20
    assert body["avgMood"] == 3.0
    assert body["avgStress"] == 2.8
    # Other organisations stay empty and suppressed.
    other = aggregate(client, "other-co").json()
    assert other["suppressed"] is True


def test_aggregate_validates_org_id(client):
    assert client.get("/v1/office/bad org/aggregate").status_code in (404, 422)
    assert client.get("/v1/office/" + "a" * 50 + "/aggregate").status_code == 422


def test_checkin_store_has_no_identity_fields(app):
    # The request body only accepts the two numbers and the org id; extra fields are ignored.
    from fastapi.testclient import TestClient

    with TestClient(app) as client:
        response = client.post(
            "/v1/office/checkins",
            json={"orgId": "acme", "mood": 3, "stress": 3, "name": "Asha", "phone": "9999999999"},
        )
        assert response.status_code == 201
        assert "name" not in response.text and "Asha" not in response.text


def test_differencing_queries_stay_suppressed_below_k(client):
    # Ten real check-ins exist. An attacker adds nine known check-ins (19 total)
    # and queries the group many times. Every reply stays suppressed, so there is
    # no aggregate to subtract from.
    for _ in range(10):
        assert post_checkin(client, mood=2, stress=4).status_code == 201
    for _ in range(9):
        assert post_checkin(client, mood=5, stress=1).status_code == 201
    for _ in range(3):
        body = aggregate(client).json()
        assert set(body) == AGGREGATE_KEYS
        assert body["suppressed"] is True
        assert body["count"] is None
        assert body["avgMood"] is None
        assert body["avgStress"] is None
        assert body["k"] == 20


def test_known_checkins_added_to_reach_k_do_not_identify_one_person(client):
    # A 10-person team exists (sum mood 30, sum stress 30). An attacker adds 10
    # known check-ins to reach k=20. The reply shows only group averages. If the
    # attacker subtracts their own known sum, they get the sum of the 10-person
    # team, not any one person's values.
    team = [(mood, 3) for mood in (1, 2, 3, 4, 5, 1, 2, 3, 4, 5)]
    for mood, stress in team:
        assert post_checkin(client, mood=mood, stress=stress).status_code == 201

    for _ in range(9):
        assert post_checkin(client, mood=5, stress=1).status_code == 201
    assert aggregate(client).json()["suppressed"] is True

    assert post_checkin(client, mood=5, stress=1).status_code == 201
    body = aggregate(client).json()
    assert set(body) == AGGREGATE_KEYS
    assert body["suppressed"] is False
    assert body["count"] == 20
    assert body["avgMood"] == 4.0
    assert body["avgStress"] == 2.0

    own_mood_sum = 10 * 5
    own_stress_sum = 10 * 1
    assert body["count"] * body["avgMood"] - own_mood_sum == sum(m for m, _ in team)
    assert body["count"] * body["avgStress"] - own_stress_sum == sum(s for _, s in team)
    # No per-person field is ever returned.
    for field in ("mood", "stress", "values", "rows", "people"):
        assert field not in body


def test_differencing_own_checkin_delta_leaks_no_extra_data(client):
    # With 20 people already in the group, adding one known check-in moves the
    # total by the attacker's own values only (within average rounding).
    seeded = [(1, 5), (2, 4), (3, 3), (4, 2), (5, 1)] * 4
    for mood, stress in seeded:
        assert post_checkin(client, mood=mood, stress=stress).status_code == 201
    before = aggregate(client).json()
    assert before["suppressed"] is False
    assert before["count"] == 20
    assert set(before) == AGGREGATE_KEYS

    assert post_checkin(client, mood=5, stress=1).status_code == 201
    after = aggregate(client).json()
    assert after["suppressed"] is False
    assert after["count"] == 21
    assert set(after) == AGGREGATE_KEYS

    mood_delta = 21 * after["avgMood"] - 20 * before["avgMood"]
    stress_delta = 21 * after["avgStress"] - 20 * before["avgStress"]
    assert abs(mood_delta - 5) <= 2.1
    assert abs(stress_delta - 1) <= 2.1
