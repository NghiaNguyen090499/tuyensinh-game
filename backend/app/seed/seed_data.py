"""Seed dữ liệu mẫu cho 4 game.

Chạy: python -m app.seed.seed_data
"""
import asyncio
import json
import logging

from sqlalchemy import select

from app.core.database import AsyncSessionLocal, init_db
from app.models.game_result import GameType
from app.models.question import Question

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")


# ─────── Wheel of Fortune phrases ───────
WHEEL_PHRASES = [
    ("INTERNET VẠN VẬT", "Công nghệ kết nối các thiết bị thông minh (IoT)", "iot"),
    ("VI MẠCH BÁN DẪN", "Linh kiện cốt lõi của thiết bị điện tử", "hardware"),
    ("XỬ LÝ TÍN HIỆU SỐ", "Môn học nền tảng ngành ĐT-VT (DSP)", "core"),
    ("TRUYỀN THÔNG VÔ TUYẾN", "Lĩnh vực nghiên cứu sóng điện từ và anten", "wireless"),
    ("ĐIỆN TỬ VIỄN THÔNG", "Tên đầy đủ của ngành học", "general"),
    ("TRÍ TUỆ NHÂN TẠO", "Lĩnh vực công nghệ nóng nhất hiện nay", "ai"),
    ("MẠCH KHUẾCH ĐẠI", "Linh kiện điện tử cơ bản trong audio và RF", "hardware"),
    ("MẠNG NƠ-RON NHÂN TẠO", "Mô hình toán học mô phỏng não bộ", "ai"),
    ("KỸ THUẬT ANTEN", "Thiết bị thu phát sóng điện từ", "wireless"),
    ("HỆ THỐNG NHÚNG", "Embedded system - vi xử lý + phần mềm chuyên dụng", "hardware"),
    ("CÔNG NGHỆ 5G", "Thế hệ mạng di động mới nhất", "wireless"),
    ("XỬ LÝ ẢNH SỐ", "Image processing - nền tảng của thị giác máy tính", "core"),
]


# ─────── Crossword keywords ───────
CROSSWORD_WORDS = [
    ("ANTEN", "Thiết bị thu phát sóng điện từ", "wireless"),
    ("DIODE", "Linh kiện bán dẫn 2 cực", "hardware"),
    ("ARDUINO", "Bo mạch vi điều khiển phổ biến cho học IoT", "iot"),
    ("PYTHON", "Ngôn ngữ lập trình dùng nhiều cho AI/ML", "ai"),
    ("FOURIER", "Phép biến đổi tín hiệu từ miền thời gian sang tần số", "core"),
    ("LAPLACE", "Phép biến đổi giải mạch điện tuyến tính", "core"),
    ("RADAR", "Hệ thống dò sóng vô tuyến phát hiện vật thể", "wireless"),
    ("SENSOR", "Cảm biến – thành phần đầu vào của IoT", "iot"),
    ("BLUETOOTH", "Chuẩn truyền không dây cự ly ngắn", "wireless"),
    ("MATLAB", "Phần mềm mô phỏng kỹ thuật phổ biến", "core"),
]


# ─────── Quiz Q&A ───────
QUIZ_QUESTIONS = [
    {
        "content": "Định luật Ohm cho biết mối quan hệ giữa các đại lượng nào?",
        "answer": "U = I × R",
        "options": ["U = I × R", "P = U × I", "F = m × a", "E = m × c²"],
        "category": "core",
        "difficulty": 1,
    },
    {
        "content": "Đơn vị đo tần số trong hệ SI là gì?",
        "answer": "Hertz (Hz)",
        "options": ["Hertz (Hz)", "Watt (W)", "Volt (V)", "Ampere (A)"],
        "category": "core",
        "difficulty": 1,
    },
    {
        "content": "Chuẩn 5G NR thuộc thế hệ thứ mấy của mạng di động?",
        "answer": "Thứ 5",
        "options": ["Thứ 4", "Thứ 5", "Thứ 6", "Thứ 3"],
        "category": "wireless",
        "difficulty": 1,
    },
    {
        "content": "Vi điều khiển nào thường dùng nhất khi học IoT cơ bản?",
        "answer": "Arduino / ESP32",
        "options": ["Arduino / ESP32", "Intel i9", "AMD Ryzen", "Apple M3"],
        "category": "iot",
        "difficulty": 1,
    },
    {
        "content": "Phép biến đổi nào chuyển tín hiệu từ miền thời gian sang miền tần số?",
        "answer": "Fourier Transform",
        "options": ["Fourier Transform", "Laplace Transform", "Z Transform", "Hilbert Transform"],
        "category": "core",
        "difficulty": 2,
    },
    {
        "content": "Trong mạng nơ-ron, hàm kích hoạt nào phổ biến nhất hiện nay?",
        "answer": "ReLU",
        "options": ["ReLU", "Sigmoid", "Tanh", "Step"],
        "category": "ai",
        "difficulty": 2,
    },
    {
        "content": "Băng tần Wi-Fi 6E hoạt động ở dải nào?",
        "answer": "6 GHz",
        "options": ["2.4 GHz", "5 GHz", "6 GHz", "60 GHz"],
        "category": "wireless",
        "difficulty": 3,
    },
    {
        "content": "Chuẩn truyền thông nào được dùng nhiều trong nhà máy thông minh (Industry 4.0)?",
        "answer": "MQTT",
        "options": ["MQTT", "FTP", "SMTP", "Telnet"],
        "category": "iot",
        "difficulty": 2,
    },
]


# ─────── Image Guess: ngành nghề ───────
IMAGE_GUESS_ITEMS = [
    {
        "content": "Hình ảnh người kỹ sư đo đạc anten trên cột phát sóng",
        "answer": "Kỹ sư truyền thông vô tuyến",
        "image_url": "https://placehold.co/600x400?text=Antenna+Engineer",
        "category": "wireless",
    },
    {
        "content": "Hình ảnh chip vi xử lý trên bo mạch",
        "answer": "Kỹ sư thiết kế vi mạch",
        "image_url": "https://placehold.co/600x400?text=IC+Designer",
        "category": "hardware",
    },
    {
        "content": "Hình ảnh hệ thống cảm biến gắn trong nhà thông minh",
        "answer": "Kỹ sư IoT / Hệ thống nhúng",
        "image_url": "https://placehold.co/600x400?text=IoT+Engineer",
        "category": "iot",
    },
    {
        "content": "Hình ảnh dashboard phân tích dữ liệu học máy",
        "answer": "Kỹ sư AI / Machine Learning",
        "image_url": "https://placehold.co/600x400?text=AI+Engineer",
        "category": "ai",
    },
]


async def run() -> None:
    logger.info("Init DB schema...")
    await init_db()

    async with AsyncSessionLocal() as db:
        # Skip nếu đã có data
        existing = await db.execute(select(Question).limit(1))
        if existing.scalar_one_or_none():
            logger.info("Đã có dữ liệu mẫu, bỏ qua seed.")
            return

        logger.info("Seeding wheel phrases...")
        for phrase, hint, category in WHEEL_PHRASES:
            db.add(
                Question(
                    game_type=GameType.WHEEL,
                    content=hint,
                    answer=phrase,
                    hint=hint,
                    category=category,
                )
            )

        logger.info("Seeding crossword words...")
        for word, hint, category in CROSSWORD_WORDS:
            db.add(
                Question(
                    game_type=GameType.CROSSWORD,
                    content=hint,
                    answer=word,
                    hint=hint,
                    category=category,
                )
            )

        logger.info("Seeding quiz questions...")
        for q in QUIZ_QUESTIONS:
            db.add(
                Question(
                    game_type=GameType.QUIZ,
                    content=q["content"],
                    answer=q["answer"],
                    options_json=json.dumps(q["options"], ensure_ascii=False),
                    category=q["category"],
                    difficulty=q["difficulty"],
                )
            )

        logger.info("Seeding image guess items...")
        for item in IMAGE_GUESS_ITEMS:
            db.add(
                Question(
                    game_type=GameType.IMAGE_GUESS,
                    content=item["content"],
                    answer=item["answer"],
                    image_url=item["image_url"],
                    category=item["category"],
                )
            )

        await db.commit()
        logger.info("Seed hoàn tất.")


if __name__ == "__main__":
    asyncio.run(run())
