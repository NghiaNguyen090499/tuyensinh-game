/** Dữ liệu mẫu cho Chiếc nón kỳ diệu (frontend fallback nếu backend chưa seed). */
export interface WheelPhrase {
  phrase: string;
  hint: string;
  category: string;
}

export const FALLBACK_PHRASES: WheelPhrase[] = [
  { phrase: "INTERNET VẠN VẬT", hint: "Công nghệ kết nối các thiết bị thông minh (IoT)", category: "iot" },
  { phrase: "VI MẠCH BÁN DẪN", hint: "Linh kiện cốt lõi của thiết bị điện tử", category: "hardware" },
  { phrase: "XỬ LÝ TÍN HIỆU SỐ", hint: "Môn học nền tảng ngành ĐT-VT (DSP)", category: "core" },
  { phrase: "TRUYỀN THÔNG VÔ TUYẾN", hint: "Lĩnh vực nghiên cứu sóng điện từ và anten", category: "wireless" },
  { phrase: "ĐIỆN TỬ VIỄN THÔNG", hint: "Tên đầy đủ của ngành học", category: "general" },
  { phrase: "TRÍ TUỆ NHÂN TẠO", hint: "Lĩnh vực công nghệ nóng nhất hiện nay", category: "ai" },
  { phrase: "MẠCH KHUẾCH ĐẠI", hint: "Linh kiện điện tử cơ bản trong audio và RF", category: "hardware" },
  { phrase: "CÔNG NGHỆ 5G", hint: "Thế hệ mạng di động mới nhất", category: "wireless" },
];

export interface WheelSegment {
  value: number;
  label: string;
  color: WheelColor;
  lose?: boolean;
  lucky?: boolean;
}

export type WheelColor = "blue" | "teal" | "gray" | "purple" | "amber" | "pink" | "green" | "coral";

export const SEGMENTS: WheelSegment[] = [
  { value: 200, label: "200", color: "blue" },
  { value: 500, label: "500", color: "teal" },
  { value: 0, label: "Mất lượt", color: "gray", lose: true },
  { value: 300, label: "300", color: "purple" },
  { value: 800, label: "800", color: "amber" },
  { value: 200, label: "200", color: "blue" },
  { value: 1000, label: "1000", color: "pink" },
  { value: 0, label: "May mắn", color: "green", lucky: true },
  { value: 400, label: "400", color: "teal" },
  { value: 0, label: "Mất lượt", color: "gray", lose: true },
  { value: 600, label: "600", color: "coral" },
  { value: 300, label: "300", color: "purple" },
];

export const RAMP: Record<WheelColor, { fill: string; text: string }> = {
  blue: { fill: "#85B7EB", text: "#042C53" },
  teal: { fill: "#5DCAA5", text: "#04342C" },
  gray: { fill: "#D3D1C7", text: "#2C2C2A" },
  purple: { fill: "#AFA9EC", text: "#26215C" },
  amber: { fill: "#FAC775", text: "#412402" },
  pink: { fill: "#ED93B1", text: "#4B1528" },
  green: { fill: "#97C459", text: "#173404" },
  coral: { fill: "#F0997B", text: "#4A1B0C" },
};
