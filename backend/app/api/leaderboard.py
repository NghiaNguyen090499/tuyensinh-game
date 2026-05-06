"""Leaderboard API — bảng xếp hạng top score."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_db
from app.models.game_result import GameResult, GameType
from app.models.player import Player
from app.schemas.game_result import LeaderboardEntry

router = APIRouter()


@router.get("", response_model=list[LeaderboardEntry])
async def get_leaderboard(
    game_type: GameType | None = Query(None),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> list[LeaderboardEntry]:
    """Top score, tuỳ chọn filter theo game_type."""
    stmt = (
        select(GameResult, Player)
        .join(Player, GameResult.player_id == Player.id)
        .order_by(GameResult.score.desc())
        .limit(limit)
    )
    if game_type is not None:
        stmt = stmt.where(GameResult.game_type == game_type)

    result = await db.execute(stmt)
    rows = result.all()

    return [
        LeaderboardEntry(
            rank=idx + 1,
            player_name=player.full_name,
            school=player.school,
            score=game.score,
            game_type=game.game_type,
            played_at=game.played_at,
        )
        for idx, (game, player) in enumerate(rows)
    ]
