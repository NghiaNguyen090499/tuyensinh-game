"""Question Pydantic schemas."""
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.game_result import GameType


class QuestionCreate(BaseModel):
    game_type: GameType
    content: str = Field(..., min_length=1)
    answer: str = Field(..., min_length=1)
    hint: str | None = None
    options_json: str | None = None
    category: str | None = None
    difficulty: int = Field(default=1, ge=1, le=5)
    image_url: str | None = None


class QuestionUpdate(BaseModel):
    content: str | None = None
    answer: str | None = None
    hint: str | None = None
    options_json: str | None = None
    category: str | None = None
    difficulty: int | None = Field(None, ge=1, le=5)
    image_url: str | None = None
    is_active: bool | None = None


class QuestionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    game_type: GameType
    content: str
    answer: str
    hint: str | None
    options_json: str | None
    category: str | None
    difficulty: int
    image_url: str | None
    is_active: bool
    created_at: datetime
