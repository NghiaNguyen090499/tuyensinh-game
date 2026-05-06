"""Sessions API — tạo/quản lý phiên chơi (room cho host mode)."""
import secrets
import string
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.models.session import Session, SessionStatus
from app.schemas.session import SessionCreate, SessionRead, SessionUpdate

router = APIRouter()

ROOM_CODE_ALPHABET = string.ascii_uppercase + string.digits
ROOM_CODE_LENGTH = 6


def generate_room_code() -> str:
    """Sinh room code 6 ký tự, dạng 'ABC123'."""
    return "".join(secrets.choice(ROOM_CODE_ALPHABET) for _ in range(ROOM_CODE_LENGTH))


@router.post("", response_model=SessionRead, status_code=status.HTTP_201_CREATED)
async def create_session(
    payload: SessionCreate,
    db: AsyncSession = Depends(get_db),
) -> Session:
    """Host tạo phiên chơi mới, trả về room_code."""
    # Sinh room_code unique (retry tối đa 5 lần)
    for _ in range(5):
        room_code = generate_room_code()
        existing = await db.execute(
            select(Session).where(Session.room_code == room_code)
        )
        if existing.scalar_one_or_none() is None:
            break
    else:
        raise HTTPException(500, "Không sinh được room code unique, thử lại")

    session = Session(
        room_code=room_code,
        mode=payload.mode,
        host_name=payload.host_name,
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session


@router.get("/{room_code}", response_model=SessionRead)
async def get_session(
    room_code: str, db: AsyncSession = Depends(get_db)
) -> Session:
    """Lấy info phiên qua room_code."""
    result = await db.execute(
        select(Session).where(Session.room_code == room_code.upper())
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy phiên")
    return session


@router.patch("/{room_code}", response_model=SessionRead)
async def update_session(
    room_code: str,
    payload: SessionUpdate,
    db: AsyncSession = Depends(get_db),
) -> Session:
    """Cập nhật phiên (đổi game đang chơi, kết thúc phiên,...)."""
    result = await db.execute(
        select(Session).where(Session.room_code == room_code.upper())
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy phiên")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(session, field, value)

    if payload.status == SessionStatus.FINISHED:
        session.finished_at = datetime.utcnow()

    await db.commit()
    await db.refresh(session)
    return session
