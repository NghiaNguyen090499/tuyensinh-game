# Tuyển Sinh Game Show

Web platform game show phục vụ tuyển sinh ngành Điện tử – Viễn thông (TDTU). Hỗ trợ cả **self-play** (thí sinh tự chơi trên điện thoại) và **host mode** (MC điều khiển + chiếu màn hình lớn) với leaderboard và lead capture.

## 🎯 Mini-games

| Game | Mô tả | Trạng thái |
|------|-------|------------|
| 🎡 **Chiếc nón kỳ diệu** | Quay vòng + đoán chữ + giải ô chữ | ✅ Hoàn chỉnh |
| 🔤 **Lật ô chữ** | Crossword chuyên ngành | 🚧 Skeleton + sample data |
| ❓ **Quiz Q&A** | Trắc nghiệm có timer | 🚧 Skeleton + sample data |
| 🖼️ **Đoán ngành qua hình** | Match ảnh ↔ ngành nghề | 🚧 Skeleton |

## 🏗️ Architecture

```
┌──────────────┐     HTTP/WS    ┌────────────────┐      asyncpg     ┌──────────────┐
│   Frontend   │ ◀────────────▶ │    Backend     │ ◀──────────────▶ │  PostgreSQL  │
│ React + Vite │                │ FastAPI + WS   │                  │    (Neon)    │
└──────────────┘                └────────────────┘                  └──────────────┘
```

**Hybrid mode flow:**
1. MC tạo session → backend trả về `room_code` (6 ký tự)
2. Display mở `/display/{room_code}` trên TV/projector
3. Thí sinh quét QR hoặc nhập code → vào `/play/{room_code}` trên điện thoại
4. WebSocket sync state giữa host ↔ display ↔ players

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- PostgreSQL 15+ (hoặc dùng SQLite cho dev nhanh)

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                # chỉnh DATABASE_URL nếu cần
python -m app.seed.seed_data        # seed dữ liệu mẫu
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
cp .env.example .env                # VITE_API_URL=http://localhost:8000
npm run dev
```

App: http://localhost:5173

## 📁 Cấu trúc

Xem chi tiết tại `frontend/CLAUDE.md` (frontend conventions) và `backend/README.md` (backend layout).

## 🎨 Design System

- **Theme**: deep navy + electric cyan + gold accent
- **Typography**: Sora (display) + Plus Jakarta Sans (body)
- **Tokens**: tất cả màu sắc qua Tailwind theme tokens, không hard-code
- **Icons**: Lucide React (không emoji trong UI)

## 🛣️ Roadmap

- [x] MVP: Wheel of Fortune full
- [x] Hybrid mode infrastructure
- [x] Lead capture + leaderboard
- [ ] Crossword complete
- [ ] Quiz complete với timer
- [ ] Image Guess complete
- [ ] Admin CMS đầy đủ
- [ ] QR code generator cho room
- [ ] Export leads sang CSV
- [ ] Multi-faculty support

## 📄 License

Internal project for TDTU Electronics & Telecommunications Faculty recruitment.
