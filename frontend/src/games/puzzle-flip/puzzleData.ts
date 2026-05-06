/** Dữ liệu 3 ngành + câu hỏi cho game Lật mảnh ghép. */

export interface PuzzleQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface MajorData {
  id: string;
  name: string;
  description: string;
  image: string;
  keywords: string[];
  color: string;
  questions: PuzzleQuestion[];
}

export const MAJORS: MajorData[] = [
  {
    id: "mechatronics",
    name: "Ngành Cơ điện tử",
    description:
      "Kết hợp cơ khí, điện tử và lập trình để thiết kế robot, hệ thống tự động thông minh.",
    image: "/images/majors/mechatronics.png",
    keywords: ["Robot", "Cơ khí", "Vi điều khiển", "Cảm biến", "PLC", "CAD/CAM"],
    color: "from-cyan-400/20 to-blue-600/20",
    questions: [
      {
        question: "Robot công nghiệp thường sử dụng loại động cơ nào để điều khiển chính xác?",
        options: ["Động cơ bước (Stepper)", "Động cơ xăng", "Tuabin hơi nước", "Động cơ diesel"],
        correctIndex: 0,
      },
      {
        question: "Ngành Cơ điện tử là sự kết hợp của những lĩnh vực nào?",
        options: [
          "Cơ khí + Điện tử + CNTT",
          "Xây dựng + Hóa học",
          "Sinh học + Y khoa",
          "Kinh tế + Quản trị",
        ],
        correctIndex: 0,
      },
      {
        question: "Vi điều khiển (Microcontroller) phổ biến nào thường dùng trong các dự án Cơ điện tử?",
        options: ["Arduino / STM32", "Máy CNC", "PLC Siemens", "Máy in 3D"],
        correctIndex: 0,
      },
      {
        question: "Cảm biến nào dùng để đo khoảng cách vật thể trong robot?",
        options: ["Cảm biến siêu âm", "Cảm biến nhiệt độ", "Cảm biến ánh sáng", "Cảm biến pH"],
        correctIndex: 0,
      },
      {
        question: "PLC là viết tắt của cụm từ nào?",
        options: [
          "Programmable Logic Controller",
          "Power Line Communication",
          "Personal Learning Center",
          "Portable Laser Cutter",
        ],
        correctIndex: 0,
      },
      {
        question: "Phần mềm CAD/CAM dùng để làm gì trong Cơ điện tử?",
        options: [
          "Thiết kế và gia công chi tiết cơ khí",
          "Lập trình website",
          "Quản lý nhân sự",
          "Soạn văn bản",
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: "automation",
    name: "CNKT Điều khiển & Tự động hoá",
    description:
      "Thiết kế hệ thống điều khiển, dây chuyền sản xuất tự động, nhà máy thông minh.",
    image: "/images/majors/automation.png",
    keywords: ["PLC/SCADA", "Tự động hoá", "IoT", "Nhà máy", "Điều khiển", "Sensor"],
    color: "from-emerald-400/20 to-teal-600/20",
    questions: [
      {
        question: "SCADA trong tự động hoá công nghiệp có chức năng gì?",
        options: [
          "Giám sát và điều khiển từ xa",
          "Thiết kế mạch in",
          "Lập trình ứng dụng di động",
          "Quản lý kho hàng",
        ],
        correctIndex: 0,
      },
      {
        question: "IoT (Internet of Things) kết nối những gì với nhau?",
        options: [
          "Thiết bị vật lý qua internet",
          "Chỉ máy tính với nhau",
          "Chỉ điện thoại thông minh",
          "Sách giáo khoa điện tử",
        ],
        correctIndex: 0,
      },
      {
        question: "Nhà máy thông minh (Smart Factory) thuộc cuộc cách mạng công nghiệp nào?",
        options: [
          "Cách mạng 4.0",
          "Cách mạng 1.0",
          "Cách mạng 2.0",
          "Cách mạng 3.0",
        ],
        correctIndex: 0,
      },
      {
        question: "Bộ điều khiển PID dùng để làm gì?",
        options: [
          "Điều khiển ổn định hệ thống tự động",
          "Phát WiFi",
          "Sạc pin điện thoại",
          "Chiếu sáng đường phố",
        ],
        correctIndex: 0,
      },
      {
        question: "Sensor (cảm biến) trong tự động hoá có vai trò gì?",
        options: [
          "Thu thập tín hiệu từ môi trường",
          "Phát nhạc",
          "Hiển thị hình ảnh",
          "Kết nối Bluetooth",
        ],
        correctIndex: 0,
      },
      {
        question: "DCS (Distributed Control System) khác PLC ở điểm nào chính?",
        options: [
          "Quản lý hệ thống phân tán quy mô lớn",
          "Chỉ dùng cho đèn giao thông",
          "Không cần phần mềm",
          "Chạy bằng năng lượng mặt trời",
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: "telecom",
    name: "CNKT Điện tử Truyền thông",
    description:
      "Phát triển hệ thống viễn thông, mạng 5G, truyền dẫn tín hiệu, thiết bị thu phát.",
    image: "/images/majors/telecom.png",
    keywords: ["5G", "Anten", "Vi mạch", "Truyền dẫn", "Tín hiệu", "Viễn thông"],
    color: "from-violet-400/20 to-purple-600/20",
    questions: [
      {
        question: "Mạng 5G có tốc độ truyền dữ liệu lý thuyết tối đa khoảng bao nhiêu?",
        options: ["20 Gbps", "100 Mbps", "1 Mbps", "10 Kbps"],
        correctIndex: 0,
      },
      {
        question: "Anten dùng để làm gì trong hệ thống truyền thông?",
        options: [
          "Thu và phát sóng điện từ",
          "Lưu trữ dữ liệu",
          "Chuyển đổi điện áp",
          "Làm mát thiết bị",
        ],
        correctIndex: 0,
      },
      {
        question: "Vi mạch (IC) được sản xuất chủ yếu từ vật liệu nào?",
        options: ["Silicon (Silic)", "Nhôm", "Đồng", "Vàng"],
        correctIndex: 0,
      },
      {
        question: "Cáp quang truyền dẫn tín hiệu bằng gì?",
        options: ["Ánh sáng (photon)", "Sóng âm", "Dòng điện DC", "Sóng nước"],
        correctIndex: 0,
      },
      {
        question: "Xử lý tín hiệu số (DSP) có ứng dụng phổ biến trong lĩnh vực nào?",
        options: [
          "Viễn thông, âm thanh, hình ảnh",
          "Nấu ăn",
          "May mặc",
          "Trồng trọt",
        ],
        correctIndex: 0,
      },
      {
        question: "Giao thức TCP/IP được sử dụng chính trong mạng nào?",
        options: ["Internet", "Mạng điện lưới", "Mạng nước sinh hoạt", "Mạng giao thông"],
        correctIndex: 0,
      },
    ],
  },
];
