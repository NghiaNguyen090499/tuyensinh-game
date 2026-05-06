"""Questions API — CRUD ngân hàng câu hỏi/từ khóa cho các game."""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.models.game_result import GameType
from app.models.question import Question
from app.schemas.question import QuestionCreate, QuestionRead, QuestionUpdate

router = APIRouter()


@router.get("", response_model=list[QuestionRead])
async def list_questions(
    game_type: GameType | None = Query(None),
    category: str | None = Query(None),
    is_active: bool = Query(True),
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
) -> list[Question]:
    """List questions với filter theo game_type, category."""
    stmt = select(Question)
    if game_type is not None:
        stmt = stmt.where(Question.game_type == game_type)
    if category is not None:
        stmt = stmt.where(Question.category == category)
    if is_active is not None:
        stmt = stmt.where(Question.is_active == is_active)
    stmt = stmt.offset(skip).limit(limit).order_by(Question.created_at.desc())
    result = await db.execute(stmt)
    return list(result.scalars().all())


@router.post("", response_model=QuestionRead, status_code=status.HTTP_201_CREATED)
async def create_question(
    payload: QuestionCreate, db: AsyncSession = Depends(get_db)
) -> Question:
    question = Question(**payload.model_dump())
    db.add(question)
    await db.commit()
    await db.refresh(question)
    return question


@router.patch("/{question_id}", response_model=QuestionRead)
async def update_question(
    question_id: str,
    payload: QuestionUpdate,
    db: AsyncSession = Depends(get_db),
) -> Question:
    result = await db.execute(select(Question).where(Question.id == question_id))
    question = result.scalar_one_or_none()
    if not question:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy câu hỏi")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(question, field, value)
    await db.commit()
    await db.refresh(question)
    return question


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_question(
    question_id: str, db: AsyncSession = Depends(get_db)
) -> None:
    """Soft delete: set is_active=False."""
    result = await db.execute(select(Question).where(Question.id == question_id))
    question = result.scalar_one_or_none()
    if not question:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy câu hỏi")
    question.is_active = False
    await db.commit()
