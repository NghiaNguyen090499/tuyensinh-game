"""Session model — phiên chơi (host mode tạo room)."""
from datetime import datetime
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import DateTime, String
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class SessionMode(str, Enum):
    SELF_PLAY = "self_play"
    HOST = "host"


class SessionStatus(str, Enum):
    WAITING = "waiting"
    ACTIVE = "active"
    FINISHED = "finished"


class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[UUID] = mapped_column(default=uuid4, primary_key=True)
    room_code: Mapped[str] = mapped_column(
        String(8), unique=True, index=True, nullable=False
    )
    mode: Mapped[SessionMode] = mapped_column(
        SqlEnum(SessionMode), default=SessionMode.HOST
    )
    status: Mapped[SessionStatus] = mapped_column(
        SqlEnum(SessionStatus), default=SessionStatus.WAITING
    )
    host_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    current_game: Mapped[str | None] = mapped_column(String(40), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )
    finished_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    def __repr__(self) -> str:
        return f"<Session {self.room_code} status={self.status.value}>"
