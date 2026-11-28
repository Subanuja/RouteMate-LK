# RouteMate LK

Smart public transportation and journey planner for Sri Lanka.

RouteMate LK helps a passenger compare demonstration bus and train options, browse places and universities, look at a map, report a problem, and ask the travel assistant. It is a hackathon prototype. The times you see are sample records for the project. They are not a live or official Sri Lankan timetable.

## What you can do

| Page | Address | What it does |
| --- | --- | --- |
| Home | `/` | Search for a journey and explore the main tools |
| Journey Planner | `/journey-planner` | Compare calculated bus and train options |
| Schedules | `/schedules` | Read the demonstration stop times |
| Routes | `/routes` | Browse corridor names. A search button appears only when both ends exist in the timetable |
| Universities | `/universities` | See 15 universities and whether the same city has a listed stop |
| Map | `/map` | Browse stops on OpenStreetMap |
| Alerts | `/alerts` | Read and submit passenger reports |
| AI Assistant | `/assistant` | Ask about a trip, a place, or a university |

## Honest data rules

- Journey times come from 14 demonstration stops and 18 demonstration services. Every result is marked `DEMO`.
- Fares are shown only when a record actually contains a fare. This dataset generally does not.
- The place list and university list are names. Their coordinates are empty, so they are not drawn as map pins.
- Map markers use approximate city positions stored in the website, not surveyed stop coordinates. The map says so. Vehicles are not tracked.
- Passenger reports stay `PENDING_REVIEW`. A passenger cannot mark their own report as verified.
- The assistant must not invent a departure time. If Gemini is busy, RouteMate answers from these same records.

## Technology

| Part | Tools |
| --- | --- |
| Website | React 19, TypeScript, Vite, React Router |
| API | Node.js, Express 5 |
| Assistant | Google Gemini, through `@google/genai`, on the server only |
| Reports | Supabase when configured, otherwise a local JSON file |
| Map | Leaflet and OpenStreetMap |
| Tests | Node.js built-in test runner |

The website and the API are two apps. The website calls the API. The Gemini key never goes to the browser.

## Requirements

- Node.js 20.19+ or 22.12+ (developed with Node.js 26)
- npm
- Git

```bash
node -v
npm -v
```

## Start the project

Use two terminals. Start the API first.

**API**

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

**Website**

```bash
cd client
npm install
copy .env.example .env
npm run dev
```

On macOS or Linux, use `cp .env.example .env` instead of `copy`.

Then open:

- Website: http://localhost:5173
- API health: http://localhost:5000/api/health

The health check returns:

```json
{
  "success": true,
  "message": "RouteMate LK backend is running"
}
```

## Settings

`server/.env` and `client/.env` are private. Git ignores them. Only the `.env.example` files are committed, and those contain placeholders.

**Server**

```text
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

**Website**

```text
VITE_API_BASE_URL=http://localhost:5000
VITE_MAP_TILE_URL=https://tile.openstreetmap.org/{z}/{x}/{y}.png
```

Put the real Gemini key and the Supabase secret key only in `server/.env`. Do not put them in any `VITE_` variable. Anything starting with `VITE_` is visible in the browser.

The current Gemini model is `gemini-3.8-flash`. The free tier allows a small number of requests per day. When that limit is reached, the assistant still replies from RouteMate’s own records instead of showing a database error.

### Supabase reports

Passenger reports use Supabase only after both of these are done:

1. Run `server/supabase/schema.sql` once in the Supabase SQL editor.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `server/.env`, then restart the API.

The secret key must be the Supabase **secret** key (`sb_secret_...`), not the publishable key. The browser never talks to Supabase directly.

If those settings are missing, reports are saved in `server/storage/reports.json`. That file is also ignored by Git.

## How a journey is calculated

The website does not invent routes in the browser. It sends the selected stops to:

`POST /api/journeys/search`

That route calls `searchJourneys()` in `server/src/services/journeyPlanner.js`.

A search includes the origin stop, the destination stop, a departure time, `bus`, `train`, or `both`, at most one transfer, and a sort of `FASTEST` or `FEWEST_TRANSFERS`.

The engine can return:

- a direct ride on one service
- one transfer, but only if the wait is at least 15 minutes
- no journey, without making one up

Results are ordered fastest first, or fewest transfers first. At most 10 journeys are returned. The travel date on the form is kept for the passenger, but this dataset is not tied to a calendar day.

Example stops: Colombo Fort, Kandy, Galle, Matara, Ella, Jaffna, Batticaloa. Colombo Fort to Kandy has several demonstration options. Batticaloa to Galle is a known case with no route.

To add a sample service, add any missing stop in `server/src/data/transportStops.js`, then add the service in `server/src/data/transportServices.js` with times in `HH:mm` order and `dataStatus: 'DEMO'`. Run `npm test` in `server`.

## AI assistant

Open `/assistant` or call `POST /api/chat`.

Gemini writes the reply when the API is available. The server can also give Gemini a few relevant RouteMate records and can call `search_transport_journeys`, which uses the same journey engine.

The assistant understands:

- greetings and general questions
- English, Tamil, and Sinhala, when Gemini answers
- short Tamil-English trip phrases, such as a request from Colombo to Kandy
- follow-ups such as “by train” and “what about the duration?”
- university short names such as SEUSL and “Peradeniya University”

If the campus is not one of the 14 timetable stops, the assistant says so. It does not invent a campus bus.

## Map

`/map` loads OpenStreetMap tiles and keeps the OpenStreetMap credit visible. Markers are teal for bus stops and blue for railway stations. Selecting a stop shows its demonstration services. The position is labelled as approximate.

## API

All paths are on `http://localhost:5000`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the API is running |
| GET | `/api/stops` | List demonstration stops. Optional: `search`, `district`, `type` |
| GET | `/api/services` | List demonstration services. Optional: `mode`, `stopId` |
| GET | `/api/schedules` | List demonstration stop times. Optional: `stopId`, `mode`, `search` |
| POST | `/api/journeys/search` | Calculate journey options |
| GET | `/api/reports` | List passenger reports |
| POST | `/api/reports` | Submit a passenger report |
| POST | `/api/chat` | Ask the assistant |

The API accepts JSON bodies up to 32 KB and allows only the website origin in `CLIENT_ORIGIN`.

## Scripts

**Website (`client/`)**

```bash
npm run dev      # start the site
npm run build    # type-check and production build
npm run lint     # check the React code
npm run preview  # serve the production build
```

**API (`server/`)**

```bash
npm run dev      # start with automatic restart
npm start        # start once
npm test         # run the backend tests
```

The tests cover direct journeys, one transfer, the 15-minute transfer rule, bus and train filters, ranking, the assistant tool, conversation follow-ups, and passenger reports.

## Project layout

```text
RouteMate-LK/
├── client/src/
│   ├── pages/            Home, planner, schedules, routes, universities, map, alerts, assistant
│   ├── components/       Shared interface pieces
│   ├── data/             Place names, universities, corridor names, map positions
│   └── services/         Calls to the API
├── server/src/
│   ├── data/             Demonstration stops and services
│   ├── services/         Journey engine, Gemini, retrieval, reports
│   ├── controllers/      HTTP handlers
│   └── tests/            Backend tests
├── server/supabase/      SQL for the passenger-report table
└── README.md
```

## What this project does not do

- It does not show official Sri Lanka Transport Board or Sri Lanka Railways timetables.
- It does not track buses or trains in real time.
- It does not verify passenger reports.
- It does not store surveyed GPS coordinates for the place or university lists.
- It does not include user accounts.

## Security

- Never commit `server/.env`, `client/.env`, or `server/storage/reports.json`.
- Never paste the Gemini key or the Supabase secret key into the website, a screenshot, or a chat.
- Report status is chosen by the server. A request cannot set a report to verified.
