import clsx, { type ClassValue } from "clsx";

/** Merge class names. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** Bảng map dấu tiếng Việt → ký tự cơ bản. */
const VN_NORM_MAP: Record<string, string> = {
  Á: "A", À: "A", Ả: "A", Ã: "A", Ạ: "A",
  Ắ: "Ă", Ằ: "Ă", Ẳ: "Ă", Ẵ: "Ă", Ặ: "Ă",
  Ấ: "Â", Ầ: "Â", Ẩ: "Â", Ẫ: "Â", Ậ: "Â",
  É: "E", È: "E", Ẻ: "E", Ẽ: "E", Ẹ: "E",
  Ế: "Ê", Ề: "Ê", Ể: "Ê", Ễ: "Ê", Ệ: "Ê",
  Í: "I", Ì: "I", Ỉ: "I", Ĩ: "I", Ị: "I",
  Ó: "O", Ò: "O", Ỏ: "O", Õ: "O", Ọ: "O",
  Ố: "Ô", Ồ: "Ô", Ổ: "Ô", Ỗ: "Ô", Ộ: "Ô",
  Ớ: "Ơ", Ờ: "Ơ", Ở: "Ơ", Ỡ: "Ơ", Ợ: "Ơ",
  Ú: "U", Ù: "U", Ủ: "U", Ũ: "U", Ụ: "U",
  Ứ: "Ư", Ừ: "Ư", Ử: "Ư", Ữ: "Ư", Ự: "Ư",
  Ý: "Y", Ỳ: "Y", Ỷ: "Y", Ỹ: "Y", Ỵ: "Y",
};

/** Strip dấu thanh: 'Ạ' → 'A', giữ ký tự đặc trưng (Ă, Â, Đ, Ê, Ô, Ơ, Ư). */
export function stripVnTone(ch: string): string {
  return VN_NORM_MAP[ch] ?? ch;
}

/** Strip dấu thanh cả chuỗi. */
export function normalizeVn(str: string): string {
  return str.toUpperCase().split("").map(stripVnTone).join("");
}

/** Bảng chữ cái tiếng Việt cơ bản (29 ký tự). */
export const VN_BASE_LETTERS = "AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY".split("");

/** Format số với dấu chấm phẩy: 12345 → "12.345" */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(n);
}

/** Format thời gian giây → "mm:ss" */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

/** Random int [min, max]. */
export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Shuffle array (Fisher-Yates). */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
