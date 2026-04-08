import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { getWsStatus, onStatusChange } from "./use-websocket";
import * as api from "@/lib/api";

export const WS_ENABLED = !!import.meta.env.VITE_WS_URL;

const NORMAL = 30_000;
const SLOW = 60_000;
const DISCONNECTED_POLL = 15_000;

// ── Connection state ────────────────────────────────────────────────

function useWsConnected(): boolean {
  const status = useSyncExternalStore(onStatusChange, getWsStatus);
  return status === "connected";
}

function useHttpConnection() {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ["ping"],
    queryFn: api.ping,
    enabled: !WS_ENABLED,
    refetchInterval: (query) => {
      if (WS_ENABLED) return false;
      if (!query.state.data) return DISCONNECTED_POLL;
      return false;
    },
    structuralSharing: false,
    select: (connected) => {
      if (!connected) {
        queryClient.setQueriesData(
          { predicate: (q) => q.queryKey[0] !== "ping" },
          undefined,
        );
      }
      return connected;
    },
  });
}

export function useConnected(): boolean {
  const wsConnected = useWsConnected();
  const { data: httpConnected } = useHttpConnection();
  return WS_ENABLED ? wsConnected : httpConnected === true;
}

export function useConnection() {
  const wsConnected = useWsConnected();
  const http = useHttpConnection();

  if (WS_ENABLED) {
    return {
      data: wsConnected,
      isLoading: getWsStatus() === "connecting",
    };
  }

  return {
    data: http.data,
    isLoading: http.isLoading,
  };
}

// ── Data hooks ──────────────────────────────────────────────────────

function useWsTopic<T>(key: string) {
  return useQuery<T>({
    queryKey: [key],
    queryFn: () => {
      throw new Error("WS-only topic — should not fetch");
    },
    enabled: false,
    staleTime: Infinity,
  });
}

function useHttpQuery<T>(key: string, queryFn: () => Promise<T>, interval: number) {
  const connected = useConnected();
  const queryClient = useQueryClient();
  const active = !WS_ENABLED && connected;
  return useQuery({
    queryKey: [key],
    queryFn: async () => {
      try {
        const result = await queryFn();
        queryClient.setQueryData(["ping"], true);
        return result;
      } catch (e) {
        queryClient.setQueryData(["ping"], false);
        throw e;
      }
    },
    refetchInterval: active ? interval : false,
    enabled: active,
    retry: false,
  });
}

function useGameData<T>(
  key: string,
  httpFn: () => Promise<T>,
  interval: number,
) {
  const ws = useWsTopic<T>(key);
  const http = useHttpQuery<T>(key, httpFn, interval);
  return WS_ENABLED ? ws : http;
}

function useHttpOnly<T>(key: string, httpFn: () => Promise<T>, interval: number) {
  return useHttpQuery<T>(key, httpFn, interval);
}

// ── Exports ─────────────────────────────────────────────────────────

export function useTime() {
  return useGameData("time", api.fetchTime, 10_000);
}

export function useWeather() {
  return useGameData("weather", api.fetchWeather, NORMAL);
}

export function useWater() {
  return useGameData("water", api.fetchWater, NORMAL);
}

export function usePower() {
  return useGameData("power", api.fetchPower, NORMAL);
}

export function useDistricts() {
  return useGameData("districts", api.fetchDistricts, SLOW);
}

export function useResources() {
  return useGameData("resources", api.fetchResources, SLOW);
}

export function usePopulation() {
  return useGameData("population", api.fetchPopulation, SLOW);
}

export function useWellbeing() {
  return useGameData("wellbeing", api.fetchWellbeing, SLOW);
}

export function useStatistics() {
  return useGameData("statistics", api.fetchStatistics, SLOW);
}

export function useLevers() {
  return useHttpOnly("levers", api.fetchLevers, NORMAL);
}

export function useAutomation() {
  return useHttpOnly("automation", api.fetchAutomation, SLOW);
}

export function useMisc() {
  return useHttpOnly("misc", api.fetchMisc, SLOW);
}
