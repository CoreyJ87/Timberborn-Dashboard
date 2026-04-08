import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

const WS_ENABLED = !!import.meta.env.VITE_WS_URL;

type WsStatus = "connecting" | "connected" | "disconnected";

const ALL_TOPICS = [
  "resources",
  "time",
  "live-data",
  "weather",
  "characters",
  "districts",
  "power",
  "wellbeing",
  "water",
  "statistics",
] as const;

const TOPIC_TO_QUERY_KEY: Record<string, string> = {
  resources: "resources",
  time: "time",
  "live-data": "live-data",
  weather: "weather",
  characters: "population",
  districts: "districts",
  power: "power",
  wellbeing: "wellbeing",
  water: "water",
  statistics: "statistics",
};

function getWsUrl(): string {
  const wsUrl = import.meta.env.VITE_WS_URL as string | undefined;
  if (wsUrl) return wsUrl;

  const base = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8080";
  const wsBase = base.replace(/^http/, "ws");
  return wsBase;
}

const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 15000];

let statusListeners: Set<(s: WsStatus) => void> = new Set();
let currentStatus: WsStatus = "disconnected";

function setStatus(s: WsStatus) {
  currentStatus = s;
  for (const fn of statusListeners) fn(s);
}

export function getWsStatus(): WsStatus {
  return currentStatus;
}

export function onStatusChange(fn: (s: WsStatus) => void): () => void {
  statusListeners.add(fn);
  return () => {
    statusListeners.delete(fn);
  };
}

export function useWebSocketConnection() {
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const retriesRef = useRef(0);
  const unmountedRef = useRef(false);

  const connect = useCallback(() => {
    if (!WS_ENABLED || unmountedRef.current) return;

    const url = getWsUrl();
    setStatus("connecting");

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      retriesRef.current = 0;
      setStatus("connected");
      ws.send(JSON.stringify({ action: "subscribe", topics: [...ALL_TOPICS] }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        if (msg.type === "welcome") return;

        if (msg.topic && msg.data !== undefined) {
          const queryKey = TOPIC_TO_QUERY_KEY[msg.topic] ?? msg.topic;
          queryClient.setQueryData([queryKey], msg.data);
        }
      } catch {
        // ignore malformed messages
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
      setStatus("disconnected");

      for (const key of Object.values(TOPIC_TO_QUERY_KEY)) {
        queryClient.setQueryData([key], undefined);
      }

      if (!unmountedRef.current) {
        const delay =
          RECONNECT_DELAYS[Math.min(retriesRef.current, RECONNECT_DELAYS.length - 1)];
        retriesRef.current++;
        setTimeout(connect, delay);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [queryClient]);

  useEffect(() => {
    if (!WS_ENABLED) return;
    unmountedRef.current = false;
    connect();
    return () => {
      unmountedRef.current = true;
      wsRef.current?.close();
    };
  }, [connect]);
}
