export type SessionMode = "self_play" | "host";
export type SessionStatus = "waiting" | "active" | "finished";

export interface Session {
  id: string;
  room_code: string;
  mode: SessionMode;
  status: SessionStatus;
  host_name: string | null;
  current_game: string | null;
  created_at: string;
  finished_at: string | null;
}

export interface SessionCreatePayload {
  mode: SessionMode;
  host_name?: string;
}
