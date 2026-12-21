from conftest import OTHER_TOKEN, TOKEN, auth
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.store import InMemoryStore


def post(client, text="I felt less alone reading this today.", circle="pcos-circle", age_gate="adult"):
    return client.post(
        "/v1/community/posts",
        json={"circleId": circle, "text": text, "ageGate": age_gate},
    )


def moderation_client(**overrides):
    return TestClient(
        create_app(
            store=InMemoryStore(),
            push_sender=None,
            settings=Settings(moderator_token="secret-mod-token", **overrides),
        )
    )


def approve(client, post_id):
    return client.post(
        f"/v1/community/moderate/{post_id}",
        json={"action": "approve"},
        headers={"X-Moderator-Token": "secret-mod-token"},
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

    with moderation_client() as mod_client:
        created = post(mod_client, text="A gentle update for the group.")
        post_id = created.json()["id"]
        wrong = mod_client.post(
            f"/v1/community/moderate/{post_id}",
            json={"action": "approve"},
            headers={"X-Moderator-Token": "wrong"},
        )
        assert wrong.status_code == 403
        ok = approve(mod_client, post_id)
        assert ok.status_code == 200
        assert ok.json()["status"] == "approved"
        listed = mod_client.get("/v1/community/pcos-circle/posts").json()["posts"]
        assert [p["text"] for p in listed] == ["A gentle update for the group."]
        assert "author" not in listed[0]


def test_contact_numbers_and_links_are_blocked(client):
    assert post(client, text="Call me on 98765 43210 anytime").status_code == 422
    assert post(client, text="See https://example.com for tablets").status_code == 422
    assert post(client, text="You are stupid and nobody likes you").status_code == 422


def test_reports_require_auth_and_are_deduplicated():
    with moderation_client() as client:
        post_id = post(client).json()["id"]
        assert approve(client, post_id).status_code == 200
        assert len(client.get("/v1/community/pcos-circle/posts").json()["posts"]) == 1

        # No token or an invalid token cannot report.
        assert client.post(f"/v1/community/posts/{post_id}/report").status_code == 401
        assert client.post(
            f"/v1/community/posts/{post_id}/report",
            headers=auth("zz" * 32),
        ).status_code == 401

        first = client.post(f"/v1/community/posts/{post_id}/report", headers=auth(TOKEN))
        assert first.status_code == 200
        assert first.json() == {"reported": True, "duplicate": False, "reports": 1}

        # The same reporter again does not add a report and does not hide the post.
        again = client.post(f"/v1/community/posts/{post_id}/report", headers=auth(TOKEN))
        assert again.status_code == 200
        assert again.json() == {"reported": True, "duplicate": True, "reports": 1}
        assert len(client.get("/v1/community/pcos-circle/posts").json()["posts"]) == 1

        second = client.post(f"/v1/community/posts/{post_id}/report", headers=auth(OTHER_TOKEN))
        assert second.json() == {"reported": True, "duplicate": False, "reports": 2}
        assert len(client.get("/v1/community/pcos-circle/posts").json()["posts"]) == 1

        third = client.post(f"/v1/community/posts/{post_id}/report", headers=auth("ef" * 32))
        assert third.json() == {"reported": True, "duplicate": False, "reports": 3}
        assert client.get("/v1/community/pcos-circle/posts").json()["posts"] == []

        unknown = client.post("/v1/community/posts/unknown/report", headers=auth(TOKEN))
        assert unknown.status_code == 404


def test_report_rate_limit_stops_one_token_spamming():
    with moderation_client(community_report_rate_limit=2, sync_ip_rate_limit=100) as client:
        post_id = post(client).json()["id"]
        assert approve(client, post_id).status_code == 200
        headers = auth(TOKEN)
        assert client.post(f"/v1/community/posts/{post_id}/report", headers=headers).status_code == 200
        assert client.post(f"/v1/community/posts/{post_id}/report", headers=headers).status_code == 200
        blocked = client.post(f"/v1/community/posts/{post_id}/report", headers=headers)
        assert blocked.status_code == 429
        assert blocked.json()["detail"] == {"code": "RATE_LIMITED"}
        # Another reporter still has its own bucket.
        assert client.post(
            f"/v1/community/posts/{post_id}/report",
            headers=auth(OTHER_TOKEN),
        ).status_code == 200
