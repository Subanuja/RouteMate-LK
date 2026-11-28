# RouteMate LK

Smart Public Transportation & Journey Planner for Sri Lanka.

This project helps people plan journeys on public transport in Sri Lanka. Phase 01 only sets up the development environment. The website features (routes, schedules, maps, and sign-in) come in later phases.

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
│   │   ├── config/         Settings helpers
│   │   ├── routes/         URL paths
│   │   ├── controllers/    Request handlers
│   │   ├── services/       Business logic
│   │   ├── middleware/     Shared request checks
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
GEMINI_API_KEY=
```

Leave `GEMINI_API_KEY` empty for now. Do not put API keys, passwords, or other secrets in frontend code. Anything that starts with `VITE_` is visible in the browser.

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

## Local development URLs

- Website: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

The health check should return:

```json
{
  "success": true,
  "message": "RouteMate LK backend is running"
}
```

## What is not included yet

Google Gemini, a database, user accounts, bus search, train schedules, maps, live tracking, delay reports, and the final page design are later phases.
