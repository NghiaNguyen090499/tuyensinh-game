"""GameResult Pydantic schemas."""
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.models.game_result import GameType


class GameResultCreate(BaseModel):
    player_id: UUID
    session_id: UUID | None = None
    game_type: GameType
    score: int = 0
    duration_seconds: int = 0
    correct_answers: int = 0
    total_questions: int = 0
    metadata_json: str | None = None


class GameResultRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    player_id: UUID
    session_id: UUID | None
    game_type: GameType
    score: int
    duration_seconds: int
    correct_answers: int
    total_questions: int
    played_at: datetime


class LeaderboardEntry(BaseModel):
    """Một dòng trên bảng xếp hạng."""
    rank: int
    player_name: str
    school: str | None
    score: int
    game_type: GameType
    played_at: datetime


class GameResultWithPlayer(BaseModel):
    """GameResult kèm tên thí sinh — dùng cho admin list results."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    player_id: UUID
    player_name: str
    session_id: UUID | None
    game_type: GameType
    score: int
    duration_seconds: int
    correct_answers: int
    total_questions: int
    played_at: datetime
