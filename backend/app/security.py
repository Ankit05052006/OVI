import hashlib
import json
import re

from fastapi import Header, HTTPException

TOKEN_PATTERN = re.compile(r"^[0-9a-f]{64}$")
BACKUP_FORMAT = "ovisphere-backup"
BACKUP_FILE_VERSION = 1


def token_hash(token: str) -> str:
    """The server stores only this hash of the token derived from the recovery code."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def require_token(authorization: str | None = Header(default=None)) -> str:
    """Returns the hashed sync token from `Authorization: Bearer <token>`."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail={"code": "INVALID_TOKEN"})
    token = authorization[len("Bearer ") :].strip()
    if not TOKEN_PATTERN.match(token):
        raise HTTPException(status_code=401, detail={"code": "INVALID_TOKEN"})
    return token_hash(token)


def validate_ciphertext(text: str, max_chars: int) -> None:
    """Checks that an uploaded snapshot looks like an Ovisphere encrypted backup.

    The server checks the envelope only. It has no key and cannot read the data.
    """
    if len(text) > max_chars:
        raise ValueError("too large")
    try:
        raw = json.loads(text)
    except ValueError as exc:
        raise ValueError("not json") from exc
    if not isinstance(raw, dict):
        raise ValueError("not an object")
    if raw.get("format") != BACKUP_FORMAT or raw.get("version") != BACKUP_FILE_VERSION:
        raise ValueError("wrong format")
    if raw.get("kdf") != "pbkdf2-sha256" or raw.get("cipher") != "aes-256-gcm":
        raise ValueError("wrong crypto")
    iterations = raw.get("iterations")
    if not isinstance(iterations, int) or isinstance(iterations, bool) or not (10_000 <= iterations <= 1_000_000):
        raise ValueError("bad iterations")
    for key in ("salt", "iv", "ciphertext"):
        value = raw.get(key)
        if not isinstance(value, str) or len(value) < 8:
            raise ValueError("missing field")
