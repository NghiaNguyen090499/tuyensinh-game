"""Connection manager — quản lý các WebSocket connection theo room."""
import asyncio
import logging
from collections import defaultdict
from typing import Any

from fastapi import WebSocket

logger = logging.getLogger(__name__)


class RoomManager:
    """In-memory manager cho rooms (đủ cho 1 server instance).

    Trong production multi-instance, cần Redis pub/sub để sync broadcast giữa các node.
    """

    def __init__(self) -> None:
        # room_code -> set of (websocket, role)
        self.rooms: dict[str, set[tuple[WebSocket, str]]] = defaultdict(set)
        self._lock = asyncio.Lock()

    async def connect(self, room_code: str, ws: WebSocket, role: str) -> None:
        await ws.accept()
        async with self._lock:
            self.rooms[room_code].add((ws, role))
        logger.info(f"[ws] {role} joined room {room_code} (total={len(self.rooms[room_code])})")

    async def disconnect(self, room_code: str, ws: WebSocket, role: str) -> None:
        async with self._lock:
            self.rooms[room_code].discard((ws, role))
            if not self.rooms[room_code]:
                del self.rooms[room_code]
        logger.info(f"[ws] {role} left room {room_code}")

    async def broadcast(
        self,
        room_code: str,
        message: dict[str, Any],
        exclude: WebSocket | None = None,
    ) -> None:
        """Gửi message tới tất cả connection trong room (trừ exclude nếu có)."""
        if room_code not in self.rooms:
            return
        dead: list[tuple[WebSocket, str]] = []
        for ws, role in list(self.rooms[room_code]):
            if ws is exclude:
                continue
            try:
                await ws.send_json(message)
            except Exception as exc:
                logger.warning(f"[ws] broadcast failed for {role}: {exc}")
                dead.append((ws, role))
        # Cleanup connection chết
        async with self._lock:
            for entry in dead:
                self.rooms[room_code].discard(entry)


room_manager = RoomManager()
