"""Games API — submit kết quả game."""
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.models.game_result import GameResult, GameType
from app.models.player import Player
from app.schemas.game_result import GameResultCreate, GameResultRead, GameResultWithPlayer

router = APIRouter()


@router.get("/results", response_model=list[GameResultWithPlayer])
async def list_results(
    game_type: GameType | None = Query(None),
    skip: int = 0,
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
) -> list[GameResultWithPlayer]:
    """List game results có kèm tên thí sinh."""
    stmt = (
        select(GameResult, Player)
        .join(Player, GameResult.player_id == Player.id)
        .order_by(GameResult.played_at.desc())
        .offset(skip)
        .limit(limit)
    )
    if game_type is not None:
        stmt = stmt.where(GameResult.game_type == game_type)

    result = await db.execute(stmt)
    rows = result.all()

    return [
        GameResultWithPlayer(
            id=gr.id,
            player_id=gr.player_id,
            player_name=p.full_name,
            session_id=gr.session_id,
            game_type=gr.game_type,
            score=gr.score,
            duration_seconds=gr.duration_seconds,
            correct_answers=gr.correct_answers,
            total_questions=gr.total_questions,
            played_at=gr.played_at,
        )
        for gr, p in rows
    ]


@router.post(
    "/results", response_model=GameResultRead, status_code=status.HTTP_201_CREATED
)
async def submit_result(
    payload: GameResultCreate,
    db: AsyncSession = Depends(get_db),
) -> GameResult:
    """Submit kết quả game (gọi sau khi player chơi xong)."""
    result = GameResult(**payload.model_dump())
    db.add(result)
    await db.commit()
    await db.refresh(result)
    return result
