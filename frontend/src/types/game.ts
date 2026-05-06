/** Type của 4 mini-game tương ứng với GameType ở backend. */
export type GameType = "wheel" | "crossword" | "quiz" | "image_guess" | "puzzle_flip";

export interface GameMeta {
  type: GameType;
  name: string;
  description: string;
  status: "ready" | "beta" | "coming-soon";
}

export const GAMES: GameMeta[] = [
  {
    type: "wheel",
    name: "Chiếc nón kỳ diệu",
    description: "Quay vòng, đoán chữ, giải ô chữ với từ khóa ngành ĐT-VT",
    status: "ready",
  },
  {
    type: "crossword",
    name: "Lật ô chữ",
    description: "Crossword chuyên ngành: anten, vi mạch, lập trình",
    status: "beta",
  },
  {
    type: "quiz",
    name: "Quiz Q&A",
    description: "Trắc nghiệm có timer, tăng độ khó dần",
    status: "beta",
  },
  {
    type: "image_guess",
    name: "Đoán ngành qua hình",
    description: "Match hình ảnh thiết bị/sản phẩm với ngành nghề",
    status: "beta",
  },
  {
    type: "puzzle_flip",
    name: "Lật mảnh ghép",
    description: "Lật 6 mảnh ghép khám phá ngành học bí ẩn của ĐT-VT",
    status: "ready",
  },
];

export interface GameResultPayload {
  player_id: string;
  session_id?: string | null;
  game_type: GameType;
  score: number;
  duration_seconds: number;
  correct_answers: number;
  total_questions: number;
  metadata_json?: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  player_name: string;
  school: string | null;
  score: number;
  game_type: GameType;
  played_at: string;
}

/** Map game_type → tên hiển thị tiếng Việt. Dùng chung thay vì duplicate switch. */
const GAME_LABELS: Record<GameType, string> = {
  wheel: "Chiếc nón kỳ diệu",
  crossword: "Lật ô chữ",
  quiz: "Quiz Q&A",
  image_guess: "Đoán ngành",
  puzzle_flip: "Lật mảnh ghép",
};

export function gameLabel(type: string): string {
  return GAME_LABELS[type as GameType] ?? type;
}
