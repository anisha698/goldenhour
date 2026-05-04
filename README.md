# Golden Hour NYC

Find the best sunset viewing spots in Manhattan and Jersey City, ranked nightly by real weather data and sun alignment.

## Stack

**Next.js 15 App Router + Tailwind CSS + MapLibre GL JS, deployed on Vercel.**

- **Next.js App Router** — API routes and pages in one framework, zero-config on Vercel, native `fetch` revalidation for 30-min weather caching.
- **MapLibre GL JS** — open-source, uses OpenFreeMap dark tiles (free, no signup). Drop-in compatible with Mapbox GL if you want to upgrade.
- **Open-Meteo** — free, no API key, accurate hourly cloud-layer breakdown (high/mid/low) which drives the scoring algorithm.
- **suncalc** — tiny, no deps, gives sunset time + azimuth from lat/lng in one call.

## Local dev

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No env vars needed — Open-Meteo and OpenFreeMap tiles require no key.

## Env vars

| Variable | Required | Notes |
|---|---|---|
| `MAPBOX_TOKEN` | No | Only needed if you switch to Mapbox GL tiles. |

## Deploy to Vercel

1. Push to GitHub.
2. Import into Vercel — auto-detects Next.js.
3. No env vars required for the default MapLibre + OpenFreeMap setup.

## Architecture

```
src/
  lib/
    types.ts        — shared TypeScript interfaces
    sun.ts          — suncalc wrapper: sunset time, golden hour window, azimuth
    weather.ts      — Open-Meteo fetch with 30-min in-memory cache
    scoring.ts      — pure scoring functions (cloud, visibility, azimuth)
  app/
    api/forecast/   — GET: today's top 3 + 7-day week for all spots
    api/spots/[slug]/ — GET: spot detail + weekly forecast + best dates this year
    page.tsx        — Home: sunset info, top 3, 7-day strip, all spots ranked
    map/page.tsx    — Interactive map with colored pins and azimuth ray
    spots/[slug]/   — Spot detail: score breakdown, mini-map, best dates
data/
  spots.json        — 12 seed spots with tuned azimuth values
```

## Tuning spot azimuths

Each spot in `data/spots.json` has `ideal_azimuth` (0=N, 90=E, 180=S, 270=W) and `viewing_arc` ([min, max]). Cross-check against [suncalc.org](https://www.suncalc.org) for target dates.

Notable windows:
- **Gantry Plaza** (~300°): late May and late July, when sunset tracks NW down 46th St.
- **Exchange Place / Hoboken** (~90°): face east — score on the golden light hitting Manhattan towers from the west.
- **Top of the Rock** (360° arc): no obstructions, scores well most nights.
