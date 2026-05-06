from fastapi import APIRouter

from app.api import games, leaderboard, players, questions, sessions

api_router = APIRouter(prefix="/api")
api_router.include_router(players.router, prefix="/players", tags=["players"])
api_router.include_router(sessions.router, prefix="/sessions", tags=["sessions"])
api_router.include_router(games.router, prefix="/games", tags=["games"])
api_router.include_router(questions.router, prefix="/questions", tags=["questions"])
api_router.include_router(leaderboard.router, prefix="/leaderboard", tags=["leaderboard"])
