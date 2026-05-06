"""Session Pydantic schemas."""
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.models.session import SessionMode, SessionStatus


class SessionCreate(BaseModel):
    mode: SessionMode = SessionMode.HOST
    host_name: str | None = None


class SessionUpdate(BaseModel):
    status: SessionStatus | None = None
    current_game: str | None = None


class SessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    room_code: str
    mode: SessionMode
    status: SessionStatus
    host_name: str | None
    current_game: str | None
    created_at: datetime
    finished_at: datetime | None
