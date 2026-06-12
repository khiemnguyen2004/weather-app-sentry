# weather-app-sentry

A small full-stack weather app built as a hands-on lab for learning Sentry **Custom Spans** and **Breadcrumbs**. Enter a city name, get the current weather — but the real point is instrumenting a realistic multi-step request flow and reading the resulting trace waterfall in Sentry.

## Why / Learning Goals

- Create and nest custom spans with the current Sentry API (`Sentry.startSpan`).
- Use breadcrumbs to record the user's action trail leading up to an event or error.
- Connect the frontend and backend into a single distributed trace.

## Architecture

A monorepo with a separate backend and frontend. The backend exposes a REST API that talks to [Open-Meteo](https://open-meteo.com/) (free, no API key) using two separate endpoints: a Geocoding API to resolve a city name to coordinates, and a Forecast API to fetch current weather for those coordinates.

```
weather-app-sentry/
├── weather-backend/    # NestJS (TypeScript) REST API — port 3001
└── weather-frontend/   # Next.js (App Router, TypeScript, Tailwind) — port 3000
```

## Request Flow & Span Design

The frontend sends a `POST` to the backend `POST /weather { city }`. The backend instruments the flow as a parent span with two children, each carrying attributes such as `city`, `lat`, and `lon`:

```
weather.lookup            (parent span)
├── geocode_city          (calls Open-Meteo Geocoding API)
└── fetch_forecast        (calls Open-Meteo Forecast API)
```

On the frontend, breadcrumbs record: app opened, search submitted, result received, and any error.

## Tech Stack

- **Language:** TypeScript
- **Frontend:** Next.js (App Router), Tailwind, `@sentry/nextjs`
- **Backend:** NestJS, `@sentry/nestjs`
- **Data source:** Open-Meteo (Geocoding + Forecast APIs)
- **Hosting:** Vercel (two separate projects)

## Prerequisites

- Node.js >= 20
- npm

## Getting Started

### Backend

```bash
cd weather-backend
npm install
npm run start:dev
```

### Frontend

```bash
cd weather-frontend
npm install
npm run dev
```

## Environment Variables

DSN values come from your own Sentry project.

**`weather-backend/.env`**

| Variable | Description |
| --- | --- |
| `PORT` | Port the backend listens on (3001). |
| `SENTRY_DSN` | Sentry DSN for the backend project. |
| `NODE_ENV` | Runtime environment (e.g. `development`). |

**`weather-frontend/.env.local`**

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API. |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN for the frontend project. |

## Roadmap

- [x] Scaffold backend & frontend
- [ ] Sentry init (backend `instrument.ts` loaded first)
- [ ] Weather logic (geocode → forecast)
- [ ] Custom spans + breadcrumbs
- [ ] Frontend UI + trace propagation
- [ ] Deploy to Vercel

## License

MIT
