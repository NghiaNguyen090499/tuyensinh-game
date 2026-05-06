"""Player Pydantic schemas."""
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class PlayerCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str | None = Field(None, min_length=8, max_length=20)
    email: EmailStr | None = None
    school: str | None = Field(None, max_length=200)
    grade: str | None = Field(None, max_length=20)
    consent_marketing: bool = False


class PlayerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    phone: str | None
    email: str | None
    school: str | None
    grade: str | None
    consent_marketing: bool
    created_at: datetime
