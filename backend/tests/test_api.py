import json

from conftest import OTHER_TOKEN, TOKEN, VALID_BACKUP, FakeSender, auth
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.store import InMemoryStore


def ciphertext(**changes) -> str:
    data = {**VALID_BACKUP, **changes}
    return json.dumps(data)


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_cors_is_strict_by_default(client):
    assert "*" not in Settings().cors_origins
    blocked = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in blocked.headers
    preflight = client.options(
        "/health",
        headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "GET"},
    )
    assert preflight.status_code == 400
    allowed = client.get("/health", headers={"Origin": "https://ovisphere.pages.dev"})
    assert allowed.headers.get("access-control-allow-origin") == "https://ovisphere.pages.dev"


def test_cors_env_ignores_wildcard(monkeypatch):
    monkeypatch.setenv("CORS_ORIGINS", "*,https://example.org")
    assert Settings.from_env().cors_origins == ("https://example.org",)
    monkeypatch.setenv("CORS_ORIGINS", "*")
    assert Settings.from_env().cors_origins == ("https://ovisphere.pages.dev",)


def test_requires_a_bearer_token(client):
    assert client.post("/v1/sync/register").status_code == 401
    assert client.get("/v1/sync/vault", headers={"Authorization": "Bearer short"}).status_code == 401
    assert client.get("/v1/sync/vault", headers=auth("zz" * 32)).status_code == 401


def test_register_is_idempotent(client):
    first = client.post("/v1/sync/register", headers=auth())
    assert first.status_code == 200
    assert first.json() == {"created": True, "revision": 0, "hasVault": False}

    second = client.post("/v1/sync/register", headers=auth())
    assert second.json() == {"created": False, "revision": 0, "hasVault": False}


def test_push_and_pull_encrypted_vault(client):
    headers = auth()
    client.post("/v1/sync/register", headers=headers)

    assert client.get("/v1/sync/vault", headers=headers).status_code == 404

    pushed = client.put(
        "/v1/sync/vault",
        headers=headers,
        json={"baseRevision": 0, "ciphertext": ciphertext()},
    )
    assert pushed.status_code == 200
    assert pushed.json()["revision"] == 1

    pulled = client.get("/v1/sync/vault", headers=headers)
    assert pulled.status_code == 200
    body = pulled.json()
    assert body["revision"] == 1
    assert body["ciphertext"] == ciphertext()
    assert body["updatedAt"]


def test_stale_revision_gets_a_conflict(client):
    headers = auth()
    client.post("/v1/sync/register", headers=headers)
    client.put("/v1/sync/vault", headers=headers, json={"baseRevision": 0, "ciphertext": ciphertext()})

    stale = client.put(
        "/v1/sync/vault",
        headers=headers,
        json={"baseRevision": 0, "ciphertext": ciphertext()},
    )
    assert stale.status_code == 409
    assert stale.json()["detail"] == {"code": "CONFLICT", "revision": 1}

    retried = client.put(
        "/v1/sync/vault",
        headers=headers,
        json={"baseRevision": 1, "ciphertext": ciphertext(ciphertext="bmV3IGNpcGhlcnRleHRuZXc=")},
    )
    assert retried.status_code == 200
    assert retried.json()["revision"] == 2


def test_rejects_data_that_is_not_an_encrypted_backup(client):
    headers = auth()
    client.post("/v1/sync/register", headers=headers)

    for bad in [
        "plain text",
        "{",
        "[]",
        ciphertext(format="other"),
        ciphertext(version=2),
        ciphertext(kdf="none"),
        ciphertext(cipher="aes-cbc"),
        ciphertext(iterations=1),
        ciphertext(salt=""),
        ciphertext(ciphertext=""),
    ]:
        response = client.put(
            "/v1/sync/vault", headers=headers, json={"baseRevision": 0, "ciphertext": bad}
        )
        assert response.status_code == 422, bad

    too_big = client.put(
        "/v1/sync/vault",
        headers=headers,
        json={"baseRevision": 0, "ciphertext": json.dumps({**VALID_BACKUP, "ciphertext": "a" * 600_000})},
    )
    assert too_big.status_code == 422
    assert client.get("/v1/sync/vault", headers=headers).status_code == 404


def test_vault_requires_registration(client):
    response = client.put(
        "/v1/sync/vault",
        headers=auth(),
        json={"baseRevision": 0, "ciphertext": ciphertext()},
    )
    assert response.status_code == 404
    assert response.json()["detail"]["code"] == "NOT_REGISTERED"


def test_each_recovery_token_has_its_own_space(client):
    first = auth(TOKEN)
    second = auth(OTHER_TOKEN)
    client.post("/v1/sync/register", headers=first)
    client.post("/v1/sync/register", headers=second)
    client.put("/v1/sync/vault", headers=first, json={"baseRevision": 0, "ciphertext": ciphertext()})

    assert client.get("/v1/sync/vault", headers=first).status_code == 200
    assert client.get("/v1/sync/vault", headers=second).status_code == 404


def test_delete_removes_the_space_and_devices(client):
    headers = auth()
    client.post("/v1/sync/register", headers=headers)
    client.put("/v1/sync/vault", headers=headers, json={"baseRevision": 0, "ciphertext": ciphertext()})
    client.put(
        "/v1/sync/push-tokens",
        headers=headers,
        json={"token": "fcm-token-123456", "platform": "android"},
    )

    deleted = client.delete("/v1/sync/vault", headers=headers)
    assert deleted.status_code == 204
    assert client.get("/v1/sync/vault", headers=headers).status_code == 404
    assert client.put(
        "/v1/sync/vault",
        headers=headers,
        json={"baseRevision": 0, "ciphertext": ciphertext()},
    ).status_code == 404

    again = client.post("/v1/sync/register", headers=headers)
    assert again.json() == {"created": True, "revision": 0, "hasVault": False}


def test_push_tokens_and_update_notification(client, sender):
    headers = auth()
    assert client.put(
        "/v1/sync/push-tokens",
        headers=headers,
        json={"token": "fcm-token-123456", "platform": "android"},
    ).status_code == 404

    client.post("/v1/sync/register", headers=headers)
    assert client.put(
        "/v1/sync/push-tokens",
        headers=headers,
        json={"token": "fcm-token-123456", "platform": "android"},
    ).status_code == 204
    assert client.put(
        "/v1/sync/push-tokens",
        headers=headers,
        json={"token": "bad-platform-token", "platform": "windows"},
    ).status_code == 422

    client.put("/v1/sync/vault", headers=headers, json={"baseRevision": 0, "ciphertext": ciphertext()})
    assert len(sender.sent) == 1
    assert sender.sent[0]["tokens"] == ["fcm-token-123456"]
    assert sender.sent[0]["data"] == {"type": "sync"}
    assert "ciphertext" not in json.dumps(sender.sent[0])

    # A second upload sends a second notification to the registered device.
    client.put(
        "/v1/sync/vault",
        headers=headers,
        json={"baseRevision": 1, "ciphertext": ciphertext(ciphertext="bmV3IGNpcGhlcnRleHRuZXc=")},
    )
    assert len(sender.sent) == 2


def test_update_sends_no_push_when_push_is_not_configured():
    sender = FakeSender(configured=False)
    app = create_app(store=InMemoryStore(), push_sender=sender, settings=Settings())
    with TestClient(app) as client:
        headers = auth()
        client.post("/v1/sync/register", headers=headers)
        client.put(
            "/v1/sync/push-tokens",
            headers=headers,
            json={"token": "fcm-token-123456", "platform": "android"},
        )
        pushed = client.put(
            "/v1/sync/vault", headers=headers, json={"baseRevision": 0, "ciphertext": ciphertext()}
        )
        assert pushed.status_code == 200
        assert sender.sent == []
