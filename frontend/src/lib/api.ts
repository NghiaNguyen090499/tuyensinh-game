/** API client cho backend FastAPI. */
import type {
  GameResultPayload,
  GameType,
  LeaderboardEntry,
} from "@/types/game";
import type { Player, PlayerCreatePayload } from "@/types/player";
import type { Session, SessionCreatePayload } from "@/types/session";

const API_BASE = (import.meta.env.VITE_API_URL ?? "http://localhost:8000") + "/api";

interface FetchOptions extends RequestInit {
  json?: unknown;
}

async function request<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const { json, headers, ...rest } = opts;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${detail}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ─────── Players ───────
export const playersApi = {
  create: (payload: PlayerCreatePayload) =>
    request<Player>("/players", { method: "POST", json: payload }),

  list: (skip = 0, limit = 100) =>
    request<Player[]>(`/players?skip=${skip}&limit=${limit}`),

  get: (id: string) => request<Player>(`/players/${id}`),
};

// ─────── Sessions ───────
export const sessionsApi = {
  create: (payload: SessionCreatePayload) =>
    request<Session>("/sessions", { method: "POST", json: payload }),

  get: (roomCode: string) => request<Session>(`/sessions/${roomCode}`),

  update: (
    roomCode: string,
    payload: { status?: string; current_game?: string }
  ) =>
    request<Session>(`/sessions/${roomCode}`, {
      method: "PATCH",
      json: payload,
    }),
};

// ─────── Games ───────
export const gamesApi = {
  submitResult: (payload: GameResultPayload) =>
    request<GameResultPayload>("/games/results", {
      method: "POST",
      json: payload,
    }),
};

// ─────── Questions ───────
export interface Question {
  id: string;
  game_type: GameType;
  content: string;
  answer: string;
  hint: string | null;
  options_json: string | null;
  category: string | null;
  difficulty: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export const questionsApi = {
  list: (params: { gameType?: GameType; category?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.gameType) sp.set("game_type", params.gameType);
    if (params.category) sp.set("category", params.category);
    const qs = sp.toString();
    return request<Question[]>(`/questions${qs ? `?${qs}` : ""}`);
  },

  create: (payload: Partial<Question> & { game_type: GameType; content: string; answer: string }) =>
    request<Question>("/questions", { method: "POST", json: payload }),

  update: (id: string, payload: Partial<Question>) =>
    request<Question>(`/questions/${id}`, { method: "PATCH", json: payload }),

  remove: (id: string) =>
    request<void>(`/questions/${id}`, { method: "DELETE" }),
};

// ─────── Leaderboard ───────
export const leaderboardApi = {
  top: (params: { gameType?: GameType; limit?: number } = {}) => {
    const sp = new URLSearchParams();
    if (params.gameType) sp.set("game_type", params.gameType);
    if (params.limit) sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return request<LeaderboardEntry[]>(`/leaderboard${qs ? `?${qs}` : ""}`);
  },
};
