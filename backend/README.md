# Backend — FastAPI + Async SQLAlchemy

## Layout

```
app/
├── main.py              # FastAPI entry, mount routers + WS
├── core/
│   ├── config.py        # Settings (pydantic-settings)
│   └── database.py      # Async engine + session factory
├── models/              # SQLAlchemy ORM models
├── schemas/             # Pydantic request/response schemas
├── api/                 # REST endpoints
│   ├── deps.py          # Shared dependencies (db session, ...)
│   ├── players.py       # POST /players (lead capture)
│   ├── sessions.py      # POST /sessions (host tạo room)
│   ├── games.py         # POST /games/results (submit kết quả)
│   ├── questions.py     # CRUD ngân hàng câu hỏi (admin)
│   └── leaderboard.py   # GET /leaderboard
├── ws/
│   ├── manager.py       # Connection manager (rooms)
│   └── room.py          # WebSocket endpoint /ws/{room_code}
└── seed/
    └── seed_data.py     # Tạo DB + insert sample data
```

## Endpoints chính

### REST
- `POST /api/players` — đăng ký thí sinh + lead info
- `POST /api/sessions` — host tạo phiên chơi mới
- `GET /api/sessions/{room_code}` — info phiên
- `POST /api/games/results` — submit điểm sau khi chơi xong
- `GET /api/leaderboard?game_type=wheel&limit=20` — top score
- `GET /api/questions?game_type=quiz` — lấy câu hỏi
- `POST /api/questions` — admin tạo câu hỏi mới

### WebSocket
- `ws://localhost:8000/ws/{room_code}?role=host&name=...`
- `ws://localhost:8000/ws/{room_code}?role=display`
- `ws://localhost:8000/ws/{room_code}?role=player&player_id=...`

**Message format:**
```json
{ "type": "spin" | "guess" | "state" | "result", "payload": {...} }
```

## Schema database

- `players` — thí sinh (id, full_name, phone, email, school, grade, consent_marketing)
- `sessions` — phiên chơi (id, room_code, mode, host_name, status)
- `game_results` — kết quả chơi (id, player_id, session_id, game_type, score, duration)
- `questions` — ngân hàng câu hỏi/từ khóa (id, game_type, content, answer, hint, category)

## Dev

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python -m app.seed.seed_data
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs
