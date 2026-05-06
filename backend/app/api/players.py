"""Players API — đăng ký thí sinh + lead capture."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.models.player import Player
from app.schemas.player import PlayerCreate, PlayerRead

router = APIRouter()


@router.post("", response_model=PlayerRead, status_code=status.HTTP_201_CREATED)
async def create_player(
    payload: PlayerCreate,
    db: AsyncSession = Depends(get_db),
) -> Player:
    """Tạo player mới (lead capture). Nếu trùng phone thì trả về player cũ."""
    if payload.phone:
        result = await db.execute(
            select(Player).where(Player.phone == payload.phone)
        )
        existing = result.scalar_one_or_none()
        if existing:
            # Update các field nếu có giá trị mới
            for field, value in payload.model_dump(exclude_unset=True).items():
                if value is not None:
                    setattr(existing, field, value)
            await db.commit()
            await db.refresh(existing)
            return existing

    player = Player(**payload.model_dump())
    db.add(player)
    await db.commit()
    await db.refresh(player)
    return player


@router.get("", response_model=list[PlayerRead])
async def list_players(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
) -> list[Player]:
    """List players (admin endpoint - cần auth ở production)."""
    result = await db.execute(
        select(Player).order_by(Player.created_at.desc()).offset(skip).limit(limit)
    )
    return list(result.scalars().all())


@router.get("/{player_id}", response_model=PlayerRead)
async def get_player(player_id: str, db: AsyncSession = Depends(get_db)) -> Player:
    result = await db.execute(select(Player).where(Player.id == player_id))
    player = result.scalar_one_or_none()
    if not player:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy thí sinh")
    return player
