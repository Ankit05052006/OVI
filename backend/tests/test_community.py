def post(client, text="I felt less alone reading this today.", circle="pcos-circle", age_gate="adult"):
    return client.post(
        "/v1/community/posts",
        json={"circleId": circle, "text": text, "ageGate": age_gate},
    )


def test_minors_cannot_post(client):
    response = post(client, age_gate="minor")
    assert response.status_code == 422
    response = post(client, age_gate="teen")
    assert response.status_code == 422


def test_posts_are_pending_until_a_moderator_approves(client):
    created = post(client)
    assert created.status_code == 201
    body = created.json()
    assert body["status"] == "pending"
    assert "text" not in body
    post_id = body["id"]

    # Nothing is public before approval.
    listed = client.get("/v1/community/pcos-circle/posts")
    assert listed.status_code == 200
    assert listed.json()["posts"] == []

    # Without a configured moderator token, moderation is closed.
    closed = client.post(f"/v1/community/moderate/{post_id}", json={"action": "approve"}, headers={"X-Moderator-Token": "x"})
    assert closed.status_code == 503

    from fastapi.testclient import TestClient

    from app.config import Settings
    from app.main import create_app
    from app.store import InMemoryStore

    app = create_app(store=InMemoryStore(), push_sender=None, settings=Settings(moderator_token="secret-mod-token"))
    with TestClient(app) as mod_client:
        assert post(mod_client).status_code == 201
        post_id = mod_client.get("/health").status_code  # keep client alive
        created = post(mod_client, text="A gentle update for the group.")
        post_id = created.json()["id"]
        wrong = mod_client.post(
            f"/v1/community/moderate/{post_id}",
            json={"action": "approve"},
            headers={"X-Moderator-Token": "wrong"},
        )
        assert wrong.status_code == 403
        ok = mod_client.post(
            f"/v1/community/moderate/{post_id}",
            json={"action": "approve"},
            headers={"X-Moderator-Token": "secret-mod-token"},
        )
        assert ok.status_code == 200
        assert ok.json()["status"] == "approved"
        listed = mod_client.get("/v1/community/pcos-circle/posts").json()["posts"]
        assert [p["text"] for p in listed] == ["A gentle update for the group."]
        assert "author" not in listed[0]


def test_contact_numbers_and_links_are_blocked(client):
    assert post(client, text="Call me on 98765 43210 anytime").status_code == 422
    assert post(client, text="See https://example.com for tablets").status_code == 422
    assert post(client, text="You are stupid and nobody likes you").status_code == 422


def test_three_reports_hide_a_post(client):
    from fastapi.testclient import TestClient

    from app.config import Settings
    from app.main import create_app
    from app.store import InMemoryStore

    app = create_app(store=InMemoryStore(), push_sender=None, settings=Settings(moderator_token="secret-mod-token"))
    with TestClient(app) as mod_client:
        post_id = post(mod_client).json()["id"]
        mod_client.post(
            f"/v1/community/moderate/{post_id}",
            json={"action": "approve"},
            headers={"X-Moderator-Token": "secret-mod-token"},
        )
        assert len(mod_client.get("/v1/community/pcos-circle/posts").json()["posts"]) == 1
        for _ in range(3):
            assert mod_client.post(f"/v1/community/posts/{post_id}/report").status_code == 200
        assert mod_client.get("/v1/community/pcos-circle/posts").json()["posts"] == []
        assert mod_client.post("/v1/community/posts/unknown/report").status_code == 404
