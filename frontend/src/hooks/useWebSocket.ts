/** Hook quản lý 1 WebSocket connection cho hybrid mode. */
import { useEffect, useRef, useState, useCallback } from "react";
import { buildWsUrl, type WsConnectOptions, type WsMessage } from "@/lib/ws";

export interface UseWebSocketResult {
  isConnected: boolean;
  send: (msg: WsMessage) => void;
  lastMessage: WsMessage | null;
}

export function useWebSocket(
  options: WsConnectOptions | null,
  onMessage?: (msg: WsMessage) => void
): UseWebSocketResult {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WsMessage | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!options) return;

    const url = buildWsUrl(options);
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);
    ws.onerror = () => setIsConnected(false);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as WsMessage;
        setLastMessage(msg);
        onMessageRef.current?.(msg);
      } catch {
        // ignore non-json
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options?.roomCode, options?.role, options?.name, options?.playerId]);

  const send = useCallback((msg: WsMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  return { isConnected, send, lastMessage };
}
