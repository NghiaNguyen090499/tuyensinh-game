"""GameResult model — kết quả mỗi lần chơi."""
from datetime import datetime
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class GameType(str, Enum):
    WHEEL = "wheel"
    CROSSWORD = "crossword"
    QUIZ = "quiz"
    IMAGE_GUESS = "image_guess"
    PUZZLE_FLIP = "puzzle_flip"


class GameResult(Base):
    __tablename__ = "game_results"

    id: Mapped[UUID] = mapped_column(default=uuid4, primary_key=True)
    player_id: Mapped[UUID] = mapped_column(
        ForeignKey("players.id", ondelete="CASCADE"), index=True
    )
    session_id: Mapped[UUID | None] = mapped_column(
        ForeignKey("sessions.id", ondelete="SET NULL"), nullable=True, index=True
    )
    game_type: Mapped[GameType] = mapped_column(SqlEnum(GameType), index=True)
    score: Mapped[int] = mapped_column(Integer, default=0)
    duration_seconds: Mapped[int] = mapped_column(Integer, default=0)
    correct_answers: Mapped[int] = mapped_column(Integer, default=0)
    total_questions: Mapped[int] = mapped_column(Integer, default=0)
    metadata_json: Mapped[str | None] = mapped_column(String(2000), nullable=True)

    played_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )
