# Timberborn Dashboard

A real-time web dashboard for [Timberborn](https://store.steampowered.com/app/1062090/Timberborn/) that displays live game data — resources, population, power, weather, water, wellbeing, districts, statistics, and HTTP levers — sourced from the [MoreHttpApi](https://github.com/CoreyJ87/TimberbornMods/tree/feature/more-http-api-endpoints/MoreHttpApi) mod.

Supports two data transport modes that can be swapped via a single environment variable:

- **WebSocket mode** (default when `VITE_WS_URL` is set) — the game pushes data as it changes; no polling
- **HTTP polling mode** (fallback) — periodically fetches each endpoint on configurable intervals

---

## Requirements

- Timberborn with the **MoreHttpApi** mod installed and running
  - HTTP API on port `8080` (default)
  - WebSocket server on port `8081` (optional, for WS mode)
- Node.js 24+ / pnpm (for local dev)
- Docker (for production deployment)

---

## Configuration

Copy `.env` and set your game's IP address:

```bash
cp .env .env.local
```

```env
# HTTP API base URL (always required)
VITE_API_URL=http://192.168.1.161:8080

# WebSocket URL — set this to enable WebSocket mode.
# Remove or leave blank to fall back to HTTP polling mode.
VITE_WS_URL=ws://192.168.1.161:8081
```

### WebSocket mode vs HTTP polling mode

| | WebSocket mode | HTTP polling mode |
|---|---|---|
| Enable | Set `VITE_WS_URL` | Remove `VITE_WS_URL` |
| Data delivery | Game pushes on change | Dashboard polls on interval |
| Latency | Real-time | 10–60 seconds depending on endpoint |
| Game API required | Port 8080 + 8081 | Port 8080 only |

In both modes, levers, automation, and misc data are always fetched via HTTP since they don't have WebSocket topics.

---

## Local Development

```bash
pnpm install
pnpm dev
```

The dev server runs on `http://localhost:5173`. HTTP API calls are proxied through Vite to avoid CORS issues. Proxy errors when the game is offline are silently suppressed.

---

## Production (Docker)

Build and run with Docker Compose:

```bash
docker compose up -d --build
```

The dashboard is served on port `3000`.

To point it at a different game host at build time:

```bash
docker compose build --build-arg VITE_API_URL=http://192.168.1.161:8080
```

> **Note:** `VITE_WS_URL` is a runtime browser environment variable and must be baked in at build time. If you change the game's IP, rebuild the image.

---

## Project Structure

```
src/
├── components/          # Dashboard card components (one per data domain)
│   ├── Dashboard.tsx    # Main layout
│   ├── TimeCard.tsx
│   ├── WeatherCard.tsx
│   ├── ResourcesCard.tsx
│   ├── PopulationCard.tsx
│   ├── PowerCard.tsx
│   ├── WaterCard.tsx
│   ├── WellbeingCard.tsx
│   ├── DistrictsCard.tsx
│   ├── StatisticsCard.tsx
│   ├── LeversCard.tsx
│   ├── AutomationCard.tsx
│   └── ConnectionStatus.tsx
├── hooks/
│   ├── use-api.ts       # All data hooks; handles WS vs HTTP mode switching
│   └── use-websocket.ts # WebSocket connection, subscribe, reconnect logic
├── lib/
│   └── api.ts           # HTTP fetch functions for all endpoints
└── types/
    └── api.ts           # TypeScript types matching MoreHttpApi response shapes
```

---

## Offline Behavior

When the game is unreachable (either no WebSocket connection or HTTP timeouts), the dashboard:
- Shows a **Disconnected** badge in the top-right corner
- Displays **"Game Offline"** in each card instead of stale or missing data
- Automatically reconnects with exponential backoff (WebSocket mode) or resumes polling once reachable again (HTTP mode)
