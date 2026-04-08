import type {
  HttpWeatherInfo,
  HttpTimeInfo,
  HttpWaterInfo,
  HttpResourceInfo,
  HttpPowerInfo,
  HttpDistrictInfo,
  HttpPopulation,
  HttpWellbeingInfo,
  HttpLeverList,
  HttpLever,
  HttpAutomationInfo,
  HttpStatisticsInfo,
  HttpHomePageInfo,
} from "@/types/api";

const API_BASE = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL ?? "http://localhost:8080");
const BASE = `${API_BASE}/MoreHttpApi`;

async function fetchJson<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${BASE}/${path}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function ping(): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(`${BASE}/ping`, { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export const fetchWeather = () => fetchJson<HttpWeatherInfo>("weather");
export const fetchTime = () => fetchJson<HttpTimeInfo>("time");
export const fetchWater = () => fetchJson<HttpWaterInfo>("water");
export const fetchResources = () => fetchJson<HttpResourceInfo>("resources");
export const fetchPower = () => fetchJson<HttpPowerInfo>("power");
export const fetchDistricts = () => fetchJson<HttpDistrictInfo>("districts");
export const fetchPopulation = () => fetchJson<HttpPopulation>("characters");
export const fetchWellbeing = () => fetchJson<HttpWellbeingInfo>("wellbeing");
export const fetchLevers = () => fetchJson<HttpLeverList>("levers");
export const fetchAutomation = () => fetchJson<HttpAutomationInfo>("automation");
export const fetchStatistics = () => fetchJson<HttpStatisticsInfo>("statistics");
export const fetchMisc = () => fetchJson<HttpHomePageInfo>("misc");

export async function toggleLever(entityId: string): Promise<HttpLever> {
  const res = await fetch(`${BASE}/levers/${entityId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}
