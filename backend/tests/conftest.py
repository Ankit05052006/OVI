import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.store import InMemoryStore

TOKEN = "ab" * 32
OTHER_TOKEN = "cd" * 32


class FakeSender:
    def __init__(self, configured: bool = True) -> None:
        self.configured = configured
        self.sent: list[dict] = []

    def send(self, tokens, title, body, data=None) -> int:
        self.sent.append({"tokens": list(tokens), "title": title, "body": body, "data": data})
        return len(tokens)


VALID_BACKUP = {
    "format": "ovisphere-backup",
    "version": 1,
    "kdf": "pbkdf2-sha256",
    "iterations": 100_000,
    "cipher": "aes-256-gcm",
    "salt": "c2FsdHNhbHRzYWx0c2FsdA==",
    "iv": "aXZpdml2aXZpdg==",
    "ciphertext": "Y2lwaGVydGV4dGNpcGhlcnRleHQ=",
    "createdAt": "2026-12-17T09:00:00.000Z",
}


@pytest.fixture
def sender() -> FakeSender:
    return FakeSender(configured=True)


@pytest.fixture
def app(sender):
    return create_app(store=InMemoryStore(), push_sender=sender, settings=Settings())


@pytest.fixture
def client(app):
    with TestClient(app) as test_client:
        yield test_client


def auth(token: str = TOKEN) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}
