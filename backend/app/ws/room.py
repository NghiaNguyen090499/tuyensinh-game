"""WebSocket endpoint /ws/{room_code} — sync state giữa host/display/players."""
import logging

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect

from app.ws.manager import room_manager

router = APIRouter()
logger = logging.getLogger(__name__)


@router.websocket("/ws/{room_code}")
async def websocket_room(
    websocket: WebSocket,
    room_code: str,
    role: str = Query("player", regex="^(host|display|player)$"),
    name: str | None = Query(None),
    player_id: str | None = Query(None),
) -> None:
    """WebSocket cho 1 phiên chơi.

    Roles:
    - host: MC điều khiển game, broadcast actions
    - display: màn hình lớn (read-only mirror)
    - player: thí sinh, có thể gửi action (guess, answer, ...)

    Message format: {"type": "...", "payload": {...}}
    """
    code = room_code.upper()
    await room_manager.connect(code, websocket, role)

    # Thông báo tới host về connection mới
    await room_manager.broadcast(
        code,
        {
            "type": "presence",
            "payload": {"role": role, "name": name, "player_id": player_id, "joined": True},
        },
        exclude=websocket,
    )

    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")
            if not msg_type:
                continue

            # Mọi role đều có thể broadcast, nhưng host có quyền cao hơn
            # Trong production: thêm validation theo role (ví dụ player chỉ gửi guess)
            await room_manager.broadcast(
                code,
                {
                    "type": msg_type,
                    "payload": data.get("payload", {}),
                    "from": role,
                    "name": name,
                },
                exclude=websocket,
            )
    except WebSocketDisconnect:
        pass
    except Exception as exc:
        logger.exception(f"[ws] error in room {code}: {exc}")
    finally:
        await room_manager.disconnect(code, websocket, role)
        await room_manager.broadcast(
            code,
            {
                "type": "presence",
                "payload": {"role": role, "name": name, "joined": False},
            },
        )
