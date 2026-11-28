# RouteMate LK

Smart Public Transportation & Journey Planner for Sri Lanka.

This project helps people plan journeys on public transport in Sri Lanka. The website currently uses demonstration screens. The backend now includes a demonstration transport dataset and a journey-planning engine. Connecting that engine to the website is Phase 05.

## Technology stack

- **Frontend** (`client/`): React, Vite, and TypeScript
- **Backend** (`server/`): Node.js and Express
- **Package manager**: npm
- **Version control**: Git

The website and the API are two separate applications. They talk to each other over HTTP.

## Project folder structure

```text
RouteMate-LK/
├── client/                 Website
│   ├── public/             Static files (favicon and similar)
│   ├── src/
│   │   ├── assets/         Images and other static assets
│   │   ├── components/     Reusable interface pieces
│   │   ├── pages/          Screens
│   │   ├── services/       Code that talks to the backend
│   │   ├── hooks/          Reusable React logic
│   │   ├── types/          TypeScript types
│   │   ├── App.tsx         Main screen
│   │   ├── main.tsx        Starts the React app
│   │   └── index.css       Global styles
│   ├── .env.example        Sample frontend settings (safe to share)
│   ├── package.json
│   └── vite.config.ts
├── server/                 API
│   ├── src/
│   │   ├── data/           Demonstration stops and services
│   │   ├── services/       Journey-planning engine
│   │   ├── utils/          Time helpers
│   │   ├── validators/     Transport data checks
│   │   ├── tests/          Journey planner tests
│   │   └── index.js        Starts the API
│   ├── .env.example        Sample backend settings (safe to share)
│   └── package.json
├── docs/                   Notes and documentation
├── .gitignore
└── README.md
```

## Prerequisites

Install these before you start:

- Node.js 20.19+ or 22.12+ (this project was set up with Node.js 26)
- npm (comes with Node.js)
- Git

Check them in a terminal:

```bash
node -v
npm -v
git --version
```

## Installation

Open a terminal in the `RouteMate-LK` folder, then run these steps once.

1. Install the website packages and create its local settings file:

```bash
cd client
npm install
copy .env.example .env
```

2. Go back one folder, then install the API packages and create its local settings file:

```bash
cd ../server
npm install
copy .env.example .env
```

`copy .env.example .env` makes a private settings file on your computer. Git ignores `.env`, so secrets are not committed. The example files are safe to keep in Git because they contain no real keys.

The frontend setting is:

```text
VITE_API_BASE_URL=http://localhost:5000
```

The backend settings are:

```text
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash
```

Put the real Gemini key only in `server/.env`. Do not put API keys, passwords, or other secrets in frontend code. Anything that starts with `VITE_` is visible in the browser.

## How to start the frontend

Open a terminal in `RouteMate-LK/client`:

```bash
npm run dev
```

This starts the website in development mode. Leave this terminal open.

To check that the website can be built for production:

```bash
npm run build
```

## How to start the backend

Open a second terminal in `RouteMate-LK/server`:

```bash
npm run dev
```

This starts the API with nodemon, which restarts the server when you save a file. Leave this terminal open.

To start the API once, without auto-restart:

```bash
npm start
```

To run the journey-planner tests:

```bash
npm test
```

## Local development URLs

- Website: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Phase 05 – API and website connection

The website now reads stops, schedules, and journey options from the backend. The planner does not calculate routes in the browser. It calls `POST /api/journeys/search`, which uses the Phase 04 `searchJourneys()` function.

Useful addresses, all on `http://localhost:5000`:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the API is running |
| GET | `/api/stops` | List demonstration stops. Optional: `search`, `district`, `type` |
| GET | `/api/services` | List demonstration services. Optional: `mode`, `stopId` |
| GET | `/api/schedules` | List demonstration stop times. Optional: `stopId`, `mode`, `search` |
| POST | `/api/journeys/search` | Calculate journey options |

Start the API first, then the website:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

The frontend reads `VITE_API_BASE_URL` from `client/.env`. The backend allows only `CLIENT_ORIGIN` (normally `http://localhost:5173`). Do not put `GEMINI_API_KEY` in the frontend.

Run the journey-engine tests from `server` with `npm test`.

The health check should return:

```json
{
  "success": true,
  "message": "RouteMate LK backend is running"
}
```

## Phase 04 – transport data and journey-planning engine

The backend contains a demonstration dataset, a journey-planning engine, and a Gemini assistant. The assistant calls the local journey engine before it explains a route. Live maps and a database are still later phases.

### Data disclaimer

The stop list and service times are **illustrative demonstration records** created for this hackathon prototype.

- They are **not** official Sri Lankan timetables.
- They are **not** live or verified.
- Every stop, service, and planned journey is marked `dataStatus: "DEMO"`.
- Journey results also include: `Demonstration data – not live or officially verified`.

Do not treat these times as current departures.

### Transport dataset structure

Two files hold the sample data:

- `server/src/data/transportStops.js` – places such as Colombo Fort and Kandy
- `server/src/data/transportServices.js` – bus and train services that visit those places in order

The planner reads these files, checks them with `server/src/validators/transportDataValidator.js`, then searches for journeys.

### Stop data format

Each stop looks like this:

```js
{
  id: 'colombo-fort',
  name: 'Colombo Fort',
  district: 'Colombo',
  stopType: 'railway_station', // or 'bus_station'
  dataStatus: 'DEMO',
}
```

There are 14 demonstration stops. GPS coordinates are intentionally not included.

### Service data format

Each service is one bus or train run, with stops in travel order:

```js
{
  id: 'train-colombo-kandy-0630',
  serviceName: 'Main Line demonstration train (morning)',
  transportMode: 'train', // or 'bus'
  routeName: 'Main Line · Colombo Fort – Kandy',
  dataStatus: 'DEMO',
  stops: [
    { stopId: 'colombo-fort', departureTime: '06:30', arrivalTime: null },
    { stopId: 'kandy', arrivalTime: '09:45', departureTime: null },
  ],
}
```

Times use `HH:mm` on the same day. Intermediate stops include both an arrival time and a departure time.

### How the journey-planning algorithm works

Call `searchJourneys(searchRequest)` from `server/src/services/journeyPlanner.js`. It is a plain JavaScript function. It does not know about HTTP.

A search request looks like this:

```js
{
  originStopId: 'colombo-fort',
  destinationStopId: 'ella',
  departureTime: '06:00',
  transportMode: 'both', // 'bus' | 'train' | 'both'
  maxTransfers: 1,       // 0 or 1 in this version
  sortBy: 'FASTEST',     // or 'FEWEST_TRANSFERS'
}
```

The function returns one of three outcomes:

1. **Invalid search** – `ok: false`, `errorType: 'INVALID_SEARCH'`
2. **No matching route** – `ok: true`, `errorType: 'NO_ROUTE'`, empty `journeys`
3. **Matches found** – `ok: true`, `journeys` filled with calculated options

### Direct journey logic

A direct journey uses **one service** where:

- the starting stop appears on the service
- the destination appears later on the same service
- the boarding time is at or after the requested departure time
- the transport type matches bus, train, or both

The engine copies the slice between those two stops. It calculates duration from the real boarding and alighting times. Results are not hardcoded.

### One-transfer logic

If `maxTransfers` is 1, the engine also looks for two services that meet at a shared stop.

Example: Colombo Fort → Kandy, then Kandy → Ella.

Rules:

- the first service starts at the requested origin
- it reaches a transfer stop that is **not** the origin or destination
- the second service starts at that transfer stop and later reaches the destination
- the second departure is after the first arrival
- the wait at the transfer must be **at least 15 minutes**
- both legs must match the selected transport type
- this version does not search for two or more transfers

If `transportMode` is `both`, a bus then a train (or train then a bus) is allowed. If it is `bus` or `train`, every leg must be that mode.

### Journey ranking

After journeys are found:

1. Invalid options are dropped.
2. Duplicate options are removed.
3. At most 10 results are kept.
4. **FASTEST** sorts by total duration, shortest first.
5. **FEWEST_TRANSFERS** puts direct journeys first, then uses duration as a tie-breaker.

There is no cheapest-fare ranking because this dataset does not include reliable fares.

### How to add a new demonstration service

1. Make sure every stop already exists in `transportStops.js`, or add the stop there first.
2. Add a new object to `transportServices.js` with a unique `id`.
3. List stops in travel order, using `HH:mm` times that move forward through the day.
4. Set `dataStatus: 'DEMO'` and `transportMode` to `bus` or `train`.
5. Run `npm test` in the `server` folder. Invalid data should fail with a clear message.

### How to run the tests

From `RouteMate-LK/server`:

```bash
npm test
```

This uses Node’s built-in test runner (`node:test`). The tests cover direct journeys, one-transfer journeys, bus/train filters, the 15-minute transfer rule, departure-time filtering, ranking, invalid input, and a no-route case.

## What is not included yet

User accounts, GPS tracking, and real provider timetables are not included. The AI assistant is available at `/assistant` and uses `POST /api/chat`. Put `GEMINI_API_KEY` and `GEMINI_MODEL` in `server/.env` only.

The map page uses Leaflet and OpenStreetMap. The tile address can be changed with `VITE_MAP_TILE_URL` in `client/.env`. Stop markers are shown only when a stop record already contains valid coordinates. This dataset does not include coordinates, so the map shows Sri Lanka without pins.

Passenger reports are stored in Supabase when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set in `server/.env`. Run `server/supabase/schema.sql` in the Supabase SQL editor first. The service role key stays on the server. If those values are missing, reports fall back to `server/storage/reports.json`. Reports stay `PENDING_REVIEW`. Passengers cannot mark them as verified.
