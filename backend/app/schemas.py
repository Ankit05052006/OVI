from pydantic import BaseModel, Field


class VaultPush(BaseModel):
    baseRevision: int = Field(ge=0)
    ciphertext: str = Field(min_length=2)
    senderToken: str | None = None


class PushTokenIn(BaseModel):
    token: str = Field(min_length=10, max_length=4096)
    platform: str = Field(pattern="^(android|ios)$")
