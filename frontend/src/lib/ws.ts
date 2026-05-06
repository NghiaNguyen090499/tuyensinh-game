/** WebSocket client wrapper cho hybrid mode sync. */

const WS_BASE = import.meta.env.VITE_WS_URL ?? "ws://localhost:8000";

export type WsRole = "host" | "display" | "player";

export interface WsMessage<T = unknown> {
  type: string;
  payload: T;
  from?: WsRole;
  name?: string;
}

export interface WsConnectOptions {
  roomCode: string;
  role: WsRole;
  name?: string;
  playerId?: string;
}

export function buildWsUrl({ roomCode, role, name, playerId }: WsConnectOptions): string {
  const sp = new URLSearchParams({ role });
  if (name) sp.set("name", name);
  if (playerId) sp.set("player_id", playerId);
  return `${WS_BASE}/ws/${roomCode.toUpperCase()}?${sp.toString()}`;
}
