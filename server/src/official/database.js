import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))

export const OFFICIAL_DATA_DIR = path.resolve(here, '../../data/official')
export const OFFICIAL_DB_PATH = path.join(OFFICIAL_DATA_DIR, 'bus-network.sqlite')

const SCHEMA = `
CREATE TABLE IF NOT EXISTS bus_operators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  operator_type TEXT,
  source_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bus_stops (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  published_name TEXT NOT NULL,
  canonical_key TEXT NOT NULL,
  district TEXT,
  province TEXT,
  name_status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS data_sources (
  id TEXT PRIMARY KEY,
  publisher TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  retrieved_on TEXT,
  effective_from TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS bus_routes (
  id TEXT PRIMARY KEY,
  route_number TEXT NOT NULL,
  route_name TEXT NOT NULL,
  origin_stop_id TEXT NOT NULL,
  destination_stop_id TEXT NOT NULL,
  operator_id TEXT,
  route_kind TEXT NOT NULL,
  verification_status TEXT NOT NULL,
  source_id TEXT NOT NULL,
  UNIQUE (route_number, origin_stop_id, destination_stop_id)
);

CREATE TABLE IF NOT EXISTS route_stops (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL,
  stop_id TEXT NOT NULL,
  stop_sequence INTEGER NOT NULL,
  UNIQUE (route_id, stop_sequence)
);

CREATE TABLE IF NOT EXISTS bus_vehicles (
  id TEXT PRIMARY KEY,
  registration_number TEXT,
  operator_id TEXT,
  bus_type TEXT,
  depot TEXT,
  route_id TEXT,
  source_id TEXT
);

CREATE TABLE IF NOT EXISTS bus_schedules (
  id TEXT PRIMARY KEY,
  route_id TEXT,
  route_number TEXT NOT NULL,
  origin_stop_id TEXT NOT NULL,
  destination_stop_id TEXT NOT NULL,
  vehicle_id TEXT,
  operator_id TEXT,
  bus_type TEXT,
  departure_time TEXT,
  arrival_time TEXT,
  arrival_day_offset INTEGER NOT NULL DEFAULT 0,
  operating_days TEXT,
  verification_status TEXT NOT NULL,
  source_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schedule_stop_times (
  id TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL,
  stop_id TEXT NOT NULL,
  stop_sequence INTEGER NOT NULL,
  arrival_time TEXT,
  departure_time TEXT,
  day_offset INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS route_fares (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL,
  bus_type TEXT NOT NULL,
  fare_lkr REAL,
  currency TEXT NOT NULL DEFAULT 'LKR',
  effective_from TEXT,
  source_id TEXT NOT NULL,
  UNIQUE (route_id, bus_type, source_id)
);

CREATE TABLE IF NOT EXISTS verification_logs (
  id TEXT PRIMARY KEY,
  source_id TEXT,
  checked_at TEXT NOT NULL,
  status TEXT NOT NULL,
  message TEXT NOT NULL,
  record_count INTEGER
);
`

export function openOfficialDatabase(file = OFFICIAL_DB_PATH) {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true })
  }
  const db = new DatabaseSync(file)
  db.exec(SCHEMA)
  return db
}
