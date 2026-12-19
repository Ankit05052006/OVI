from conftest import TOKEN
from fastapi import HTTPException

from app.push import FcmSender, build_fcm_message, fcm_sender_from_settings
from app.config import Settings
from app.security import require_token, token_hash, validate_ciphertext


def test_token_hash_is_stable_and_hides_the_token():
    hashed = token_hash(TOKEN)
    assert hashed == token_hash(TOKEN)
    assert hashed != TOKEN
    assert len(hashed) == 64


def test_require_token_returns_the_hash():
    assert require_token(f"Bearer {TOKEN}") == token_hash(TOKEN)


def test_require_token_rejects_missing_or_odd_headers():
    for header in [None, "", TOKEN, "Basic abc", "Bearer ", "Bearer xyz", f"Bearer {TOKEN} extra"]:
        try:
            require_token(header)
        except HTTPException as error:
            assert error.status_code == 401
        else:
            raise AssertionError(f"accepted {header!r}")


def test_validate_ciphertext_accepts_the_envelope():
    validate_ciphertext(
        '{"format":"ovisphere-backup","version":1,"kdf":"pbkdf2-sha256",'
        '"iterations":100000,"cipher":"aes-256-gcm",'
        '"salt":"c2FsdHNhbHRzYWx0c2FsdA==","iv":"aXZpdml2aXZpdg==",'
        '"ciphertext":"Y2lwaGVydGV4dA=="}',
        512_000,
    )


def test_validate_ciphertext_never_guesses():
    for bad in ["", "null", "123", '{"format":"ovisphere-backup"}']:
        try:
            validate_ciphertext(bad, 512_000)
        except ValueError:
            pass
        else:
            raise AssertionError(f"accepted {bad!r}")


def test_fcm_message_has_no_health_data():
    message = build_fcm_message("device-token", "Title", "Body", {"type": "sync"})
    assert message == {
        "message": {
            "token": "device-token",
            "notification": {"title": "Title", "body": "Body"},
            "data": {"type": "sync"},
        }
    }


def test_fcm_sender_is_off_without_credentials():
    sender = fcm_sender_from_settings(Settings())
    assert sender.configured is False
    assert sender.send(["device-token"], "Title", "Body") == 0

    unconfigured = FcmSender(None)
    assert unconfigured.send([], "Title", "Body") == 0
