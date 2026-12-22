from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class VaultPush(BaseModel):
    baseRevision: int = Field(ge=0)
    ciphertext: str = Field(min_length=2)
    senderToken: str | None = None


class PushTokenIn(BaseModel):
    token: str = Field(min_length=10, max_length=4096)
    platform: str = Field(pattern="^(android|ios)$")


class OfficeCheckInIn(BaseModel):
    # Anonymous workplace pulse: only these three fields are kept. Extra fields are dropped.
    model_config = ConfigDict(extra="ignore")

    orgId: str = Field(pattern="^[a-z0-9-]{3,40}$")
    mood: int = Field(ge=1, le=5)
    stress: int = Field(ge=1, le=5)


class CommunityPostIn(BaseModel):
    # Community posts are anonymous. Minors are not allowed to post or read.
    model_config = ConfigDict(extra="ignore")

    circleId: str = Field(pattern="^[a-z0-9-]{3,40}$")
    text: str = Field(min_length=10, max_length=500)
    ageGate: Literal["adult"]


class ModerationIn(BaseModel):
    action: Literal["approve", "reject"]


class LabScanIn(BaseModel):
    # Only the photo and its mime type are read. Extra fields such as a name are dropped.
    model_config = ConfigDict(extra="ignore")

    imageBase64: str = Field(min_length=8, max_length=8_000_000)
    mimeType: Literal["image/png", "image/jpeg", "image/webp"]


class AiAskIn(BaseModel):
    # Only the question text is read. Extra fields such as logs are dropped.
    model_config = ConfigDict(extra="ignore")

    question: str = Field(min_length=3, max_length=400)
    ageGate: Literal["adult"]
