import fs from 'node:fs'
import path from 'node:path'
import { DISTRICTS, PLACE_ALIASES, PLACE_DICTIONARY } from './placeDictionary.js'
import { parseNtcFareMarkdown } from './parseFareTable.js'
import { OFFICIAL_DATA_DIR, openOfficialDatabase } from './database.js'

const FARE_SOURCE = {
  id: 'ntc-full-fare-2026-07-06',
  publisher: 'National Transport Commission',
  title: 'Inter-provincial full bus fare',
  url: 'https://www.ntc.gov.lk/bus_fare/2026/July/Inter%20Provincial%20Full%20Bus%20Fare.pdf',
  retrievedOn: '2026-11-30',
  effectiveFrom: '2026-07-06',
  notes:
    'Route number, terminal names, and full-ticket fares were read from this official PDF. The PDF does not publish departure times, arrival times, operating days, registration numbers, depots, or whether a trip is SLTB or private.',
}

const BUS_TYPES = [
  ['normalFareLkr', 'Normal'],
  ['semiLuxuryFareLkr', 'Semi-luxury'],
  ['luxuryFareLkr', 'Luxury'],
]

const byPublished = new Map(PLACE_DICTIONARY.map((item) => [item[0], item]))
const byEnglish = new Map(PLACE_DICTIONARY.map((item) => [item[1].toLowerCase(), item]))

export const KNOWN_GAPS = [
  {
    source: 'National Transport Commission fare PDF, 6 July 2026',
    missing:
      'Departure times, arrival times, operating days, bus registration numbers, depot names, and SLTB or private operator are not printed. Those fields are left empty.',
  },
  {
    source: 'National Transport Commission timetable index, https://ntc.gov.lk/times/',
    missing:
      'The page is an interactive origin and destination picker. It did not provide a bulk timetable download. Many running sheets linked from NTC Drive folders are scans without a text layer, so they were not imported.',
  },
  {
    source: 'SLTB eSeat, https://sltb.eseat.lk/bus/schedule/search',
    missing:
      'Schedules are published only as a from/to search. There is no public list of stand IDs and no bulk file. The Jaffna to Trincomalee route 88 timetable retrieved on 30 November 2026 was imported. Other pairs were not crawled.',
  },
  {
    source: 'Provincial Road Passenger Transport Authorities',
    missing:
      'Intra-provincial routes for the Western, Southern, Central, North Western, Sabaragamuwa, Uva, Northern, Eastern, and North Central authorities were not published as one machine-readable timetable. They are not in the NTC inter-provincial fare PDF.',
  },
  {
    source: 'NTC southern expressway fare PDF',
    missing:
      'A July 2025 expressway fare PDF was found, but its place-name text was too corrupted to validate. It was not imported. A later complete southern expressway file was not found on the fare index.',
  },
  {
    source: 'National Transport Statistics route annexes',
    missing:
      'The 2025 statistical report lists inter-provincial routes “as at 2022”. Those historical permit counts were not imported as current 2026 services.',
  },
]

function nowIso() {
  return new Date().toISOString()
}

function fold(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[_./]+/g, ' ')
    .replace(/\s+/g, ' ')
}

export function resolvePlace(value) {
  const printed = String(value ?? '').trim().replace(/\s+/g, ' ')
  const known = byPublished.get(printed) || byEnglish.get(printed.toLowerCase())
  if (known) {
    return {
      name: known[1],
      publishedName: printed,
      canonicalKey: known[1].toLowerCase(),
      district: known[2],
      province: known[3],
      nameStatus: 'RESOLVED',
    }
  }

  const alias = PLACE_ALIASES[fold(printed)]
  if (alias) {
    const english = byEnglish.get(alias)
    return {
      name: english ? english[1] : alias.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      publishedName: printed,
      canonicalKey: alias,
      district: english?.[2] ?? null,
      province: english?.[3] ?? null,
      nameStatus: 'RESOLVED',
    }
  }

  return {
    name: printed,
    publishedName: printed,
    canonicalKey: fold(printed) || printed,
    district: null,
    province: null,
    nameStatus: 'UNRESOLVED',
  }
}

export function canonicalKey(value) {
  return resolvePlace(value).canonicalKey
}

function slug(value) {
  const ascii = fold(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (ascii.length >= 2) return ascii
  return `p-${Buffer.from(String(value)).toString('hex').slice(0, 24)}`
}

function stopIdFor(place) {
  return `bus-${slug(place.canonicalKey || place.publishedName)}`
}

function ensureStop(db, rawName, createdAt) {
  const place = resolvePlace(rawName)
  const id = stopIdFor(place)
  const existing = db.prepare('SELECT id FROM bus_stops WHERE id = ?').get(id)
  if (!existing) {
    db.prepare(
      `INSERT INTO bus_stops
        (id, name, published_name, canonical_key, district, province, name_status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      place.name,
      place.publishedName,
      place.canonicalKey,
      place.district,
      place.province,
      place.nameStatus,
      createdAt,
    )
  }
  return { id, ...place }
}

function ensureOperator(db, name, sourceId, createdAt) {
  if (!name) return null
  const existing = db.prepare('SELECT id FROM bus_operators WHERE name = ?').get(name)
  if (existing) return existing.id
  const id = `operator-${slug(name)}`
  db.prepare(
    `INSERT INTO bus_operators (id, name, operator_type, source_id, created_at)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(id, name, name === 'Sri Lanka Transport Board' ? 'SLTB' : 'PUBLISHED', sourceId, createdAt)
  return id
}

function ensureSource(db, source) {
  db.prepare(
    `INSERT INTO data_sources (id, publisher, title, url, retrieved_on, effective_from, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       publisher = excluded.publisher,
       title = excluded.title,
       url = excluded.url,
       retrieved_on = excluded.retrieved_on,
       effective_from = excluded.effective_from,
       notes = excluded.notes`,
  ).run(
    source.id,
    source.publisher,
    source.title,
    source.url,
    source.retrievedOn ?? null,
    source.effectiveFrom ?? null,
    source.notes ?? null,
  )
}

function logVerification(db, sourceId, status, message, recordCount) {
  db.prepare(
    `INSERT INTO verification_logs (id, source_id, checked_at, status, message, record_count)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(`log-${Date.now()}-${Math.random().toString(16).slice(2)}`, sourceId, nowIso(), status, message, recordCount)
}

function fareRows(record) {
  return BUS_TYPES.flatMap(([field, busType]) => {
    const fare = record[field]
    return fare == null ? [] : [{ busType, fareLkr: fare }]
  })
}

export function importFareRecords(db, records, source = FARE_SOURCE) {
  const createdAt = nowIso()
  ensureSource(db, source)
  let inserted = 0
  let duplicates = 0

  const insertRoute = db.prepare(
    `INSERT OR IGNORE INTO bus_routes
      (id, route_number, route_name, origin_stop_id, destination_stop_id, operator_id, route_kind, verification_status, source_id)
     VALUES (?, ?, ?, ?, ?, NULL, 'INTER_PROVINCIAL', 'FARE_VERIFIED_TIMETABLE_NOT_PUBLISHED', ?)`,
  )
  const insertFare = db.prepare(
    `INSERT OR IGNORE INTO route_fares
      (id, route_id, bus_type, fare_lkr, currency, effective_from, source_id)
     VALUES (?, ?, ?, ?, 'LKR', ?, ?)`,
  )
  const insertRouteStop = db.prepare(
    `INSERT OR IGNORE INTO route_stops (id, route_id, stop_id, stop_sequence) VALUES (?, ?, ?, ?)`,
  )

  db.exec('BEGIN')
  try {
    for (const record of records) {
      const origin = ensureStop(db, record.originPublished, createdAt)
      const destination = ensureStop(db, record.destinationPublished, createdAt)
      if (origin.canonicalKey === destination.canonicalKey) continue
      const routeId = `route-${slug(record.routeNumber)}-${origin.id}-${destination.id}`
      const routeName = `${record.routeNumber} · ${origin.name} – ${destination.name}`
      const result = insertRoute.run(routeId, record.routeNumber, routeName, origin.id, destination.id, source.id)
      if (result.changes === 0) {
        duplicates += 1
        continue
      }
      inserted += 1
      insertRouteStop.run(`${routeId}-0`, routeId, origin.id, 0)
      insertRouteStop.run(`${routeId}-1`, routeId, destination.id, 1)
      for (const fare of fareRows(record)) {
        insertFare.run(
          `${routeId}-${slug(fare.busType)}`,
          routeId,
          fare.busType,
          fare.fareLkr,
          source.effectiveFrom ?? null,
          source.id,
        )
      }
    }
    logVerification(
      db,
      source.id,
      'IMPORTED',
      `Imported ${inserted} verified fare routes. ${duplicates} duplicate rows were skipped.`,
      inserted,
    )
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  return { inserted, duplicates }
}

function parseClock(value) {
  if (value == null || value === '') return null
  const match = String(value).trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  return match ? `${match[1]}:${match[2]}` : undefined
}

export function importScheduleRecords(db, schedules, source) {
  const createdAt = nowIso()
  ensureSource(db, source)
  let inserted = 0
  const rejected = []

  db.exec('BEGIN')
  try {
    for (const item of schedules) {
      const departure = parseClock(item.departureTime)
      const arrival = parseClock(item.arrivalTime)
      if (departure === undefined || arrival === undefined) {
        rejected.push({ item, reason: 'A clock time is not in HH:mm form.' })
        continue
      }
      if (!item.routeNumber || !item.origin || !item.destination) {
        rejected.push({ item, reason: 'Route number, origin, and destination are required.' })
        continue
      }
      const origin = ensureStop(db, item.origin, createdAt)
      const destination = ensureStop(db, item.destination, createdAt)
      const operatorId = ensureOperator(db, item.operator, source.id, createdAt)
      const route = db
        .prepare(
          `SELECT id FROM bus_routes
           WHERE route_number = ? AND (
             (origin_stop_id = ? AND destination_stop_id = ?)
             OR (origin_stop_id = ? AND destination_stop_id = ?)
           )
           LIMIT 1`,
        )
        .get(String(item.routeNumber), origin.id, destination.id, destination.id, origin.id)

      let routeId = route?.id ?? null
      if (!routeId) {
        routeId = `route-${slug(item.routeNumber)}-${origin.id}-${destination.id}`
        db.prepare(
          `INSERT OR IGNORE INTO bus_routes
            (id, route_number, route_name, origin_stop_id, destination_stop_id, operator_id, route_kind, verification_status, source_id)
           VALUES (?, ?, ?, ?, ?, ?, 'PUBLISHED_SCHEDULE', 'SCHEDULE_VERIFIED', ?)`,
        ).run(
          routeId,
          String(item.routeNumber),
          `${item.routeNumber} · ${origin.name} – ${destination.name}`,
          origin.id,
          destination.id,
          operatorId,
          source.id,
        )
      }

      const scheduleId = `schedule-${slug(item.routeNumber)}-${origin.id}-${destination.id}-${departure}-${item.busType || 'any'}`
      const existing = db.prepare('SELECT id FROM bus_schedules WHERE id = ?').get(scheduleId)
      if (existing) continue

      let vehicleId = null
      if (item.registrationNumber) {
        vehicleId = `vehicle-${slug(item.registrationNumber)}`
        db.prepare(
          `INSERT OR IGNORE INTO bus_vehicles
            (id, registration_number, operator_id, bus_type, depot, route_id, source_id)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          vehicleId,
          String(item.registrationNumber).trim(),
          operatorId,
          item.busType ?? null,
          item.depot ?? null,
          routeId,
          source.id,
        )
      }

      db.prepare(
        `INSERT INTO bus_schedules
          (id, route_id, route_number, origin_stop_id, destination_stop_id, vehicle_id, operator_id, bus_type, departure_time, arrival_time, arrival_day_offset, operating_days, verification_status, source_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULE_VERIFIED', ?)`,
      ).run(
        scheduleId,
        routeId,
        String(item.routeNumber),
        origin.id,
        destination.id,
        vehicleId,
        operatorId,
        item.busType ?? null,
        departure,
        arrival,
        Number.isInteger(item.arrivalDayOffset) ? item.arrivalDayOffset : 0,
        item.operatingDays ?? null,
        source.id,
      )

      const via = Array.isArray(item.via) ? item.via.filter(Boolean) : []
      const sequence = [origin, ...via.map((name) => ensureStop(db, name, createdAt)), destination]
      sequence.forEach((stop, index) => {
        const isOrigin = index === 0
        const isDestination = index === sequence.length - 1
        db.prepare(
          `INSERT INTO schedule_stop_times
            (id, schedule_id, stop_id, stop_sequence, arrival_time, departure_time, day_offset)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          `${scheduleId}-${index}`,
          scheduleId,
          stop.id,
          index,
          isDestination ? arrival : null,
          isOrigin ? departure : null,
          isDestination ? Number(item.arrivalDayOffset) || 0 : 0,
        )
      })
      inserted += 1
    }
    logVerification(db, source.id, 'IMPORTED', `Imported ${inserted} published timetable rows.`, inserted)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  return { inserted, rejected }
}

export function importTabularRecords(db, rows, source) {
  if (!source?.id || !source?.url || !source?.publisher) {
    throw new Error('An import needs a publisher, a source URL, and a source id.')
  }
  const fareRecords = []
  const schedules = []
  const rejected = []

  for (const row of rows) {
    const routeNumber = String(row.route_number ?? row.routeNumber ?? '').trim()
    const origin = String(row.origin ?? '').trim()
    const destination = String(row.destination ?? '').trim()
    if (!routeNumber || !origin || !destination) {
      rejected.push({ row, reason: 'route_number, origin, and destination are required.' })
      continue
    }
    const departure = row.departure_time ?? row.departureTime ?? ''
    if (String(departure).trim()) {
      schedules.push({
        routeNumber,
        origin,
        destination,
        via: String(row.via ?? '')
          .split('|')
          .map((item) => item.trim())
          .filter(Boolean),
        departureTime: String(departure).trim(),
        arrivalTime: String(row.arrival_time ?? row.arrivalTime ?? '').trim() || null,
        arrivalDayOffset: Number(row.arrival_day_offset ?? row.arrivalDayOffset ?? 0) || 0,
        busType: row.bus_type ?? row.busType ?? null,
        operator: row.operator ?? null,
        registrationNumber: row.registration_number ?? row.registrationNumber ?? null,
        depot: row.depot ?? null,
        operatingDays: row.operating_days ?? row.operatingDays ?? null,
      })
      continue
    }

    const fare = row.fare_lkr ?? row.fareLkr
    const amount = fare == null || fare === '' ? null : Number(fare)
    if (amount != null && (!Number.isFinite(amount) || amount <= 0)) {
      rejected.push({ row, reason: 'fare_lkr must be a positive number when it is present.' })
      continue
    }
    const busType = String(row.bus_type ?? row.busType ?? 'Normal')
    fareRecords.push({
      routeNumber,
      originPublished: origin,
      destinationPublished: destination,
      normalFareLkr: busType.toLowerCase() === 'normal' ? amount : null,
      semiLuxuryFareLkr: busType.toLowerCase().includes('semi') ? amount : null,
      luxuryFareLkr: busType.toLowerCase().includes('lux') || busType.toLowerCase() === 'ac' ? amount : null,
    })
  }

  const fareResult = fareRecords.length ? importFareRecords(db, fareRecords, source) : { inserted: 0, duplicates: 0 }
  const scheduleResult = schedules.length
    ? importScheduleRecords(db, schedules, source)
    : { inserted: 0, rejected: [] }

  return {
    routes: fareResult.inserted,
    schedules: scheduleResult.inserted,
    duplicates: fareResult.duplicates,
    rejected: [...rejected, ...scheduleResult.rejected],
  }
}

function loadSnapshot() {
  const file = path.join(OFFICIAL_DATA_DIR, 'ntc-interprovincial-full-fare-2026-07-06.md')
  return parseNtcFareMarkdown(fs.readFileSync(file, 'utf8'))
}

function loadSltbSnapshot() {
  const file = path.join(OFFICIAL_DATA_DIR, 'sltb-route-88-jaffna-trincomalee.json')
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

export function seedOfficialDatabase(db) {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM bus_routes').get()
  if (existing.count > 0) return { seeded: false }

  const parsed = loadSnapshot()
  const fareResult = importFareRecords(db, parsed.records, FARE_SOURCE)
  logVerification(
    db,
    FARE_SOURCE.id,
    'PARTIAL',
    `${parsed.rejected.length} fare-table fragments were rejected because a route number or fare could not be validated. They were not guessed.`,
    parsed.rejected.length,
  )
  const sltb = loadSltbSnapshot()
  const scheduleResult = importScheduleRecords(db, sltb.schedules, {
    id: sltb.source.id,
    publisher: sltb.source.publisher,
    title: sltb.source.title,
    url: sltb.source.url,
    retrievedOn: sltb.source.retrievedOn,
    notes: sltb.source.notes,
  })
  return { seeded: true, fareResult, scheduleResult, rejected: parsed.rejected.length }
}

let sharedDb

export function officialDatabase() {
  if (!sharedDb) {
    sharedDb = openOfficialDatabase()
    seedOfficialDatabase(sharedDb)
  }
  return sharedDb
}

export function prepareOfficialDatabase() {
  const db = officialDatabase()
  checkOfficialSources(db).catch(() => {})
  return Promise.resolve()
}

function clockMinutes(value) {
  const parsed = parseClock(value)
  if (!parsed) return null
  const [hours, minutes] = parsed.split(':').map(Number)
  return hours * 60 + minutes
}

function durationMinutes(departure, arrival, dayOffset) {
  const start = clockMinutes(departure)
  const end = clockMinutes(arrival)
  if (start == null || end == null) return null
  return end + dayOffset * 24 * 60 - start
}

function listStops(db) {
  return db.prepare('SELECT * FROM bus_stops').all()
}

export function searchOfficialBuses(db, query) {
  const fromKey = canonicalKey(query.originName)
  const toKey = canonicalKey(query.destinationName)
  if (!fromKey || !toKey || fromKey === toKey) return []

  const stops = new Map(listStops(db).map((stop) => [stop.id, stop]))
  const matchesKey = (stopId, key) => stops.get(stopId)?.canonical_key === key
  const requested = clockMinutes(query.departureTime || '00:00')
  const fares = db.prepare('SELECT * FROM route_fares').all()
  const faresByRoute = new Map()
  for (const fare of fares) {
    const list = faresByRoute.get(fare.route_id) ?? []
    list.push(fare)
    faresByRoute.set(fare.route_id, list)
  }
  const operators = new Map(db.prepare('SELECT * FROM bus_operators').all().map((row) => [row.id, row]))
  const sources = new Map(db.prepare('SELECT * FROM data_sources').all().map((row) => [row.id, row]))
  const routes = db.prepare('SELECT * FROM bus_routes').all()
  const schedules = db.prepare('SELECT * FROM bus_schedules').all()
  const stopTimes = db.prepare('SELECT * FROM schedule_stop_times ORDER BY stop_sequence').all()
  const timesBySchedule = new Map()
  for (const time of stopTimes) {
    const list = timesBySchedule.get(time.schedule_id) ?? []
    list.push(time)
    timesBySchedule.set(time.schedule_id, list)
  }

  const results = []
  const scheduledDirections = new Set()

  for (const schedule of schedules) {
    if (!matchesKey(schedule.origin_stop_id, fromKey) || !matchesKey(schedule.destination_stop_id, toKey)) {
      continue
    }
    const departureMinutes = clockMinutes(schedule.departure_time)
    if (requested != null && departureMinutes != null && departureMinutes < requested) continue
    scheduledDirections.add(`${schedule.route_id}:${schedule.bus_type || ''}`)
    const route = routes.find((item) => item.id === schedule.route_id)
    const fare = (faresByRoute.get(schedule.route_id) ?? []).find((item) => item.bus_type === schedule.bus_type)
    const sameDirection = route && matchesKey(route.origin_stop_id, fromKey) && matchesKey(route.destination_stop_id, toKey)
    const times = timesBySchedule.get(schedule.id) ?? []
    const intermediate = times
      .filter((time) => time.stop_sequence > 0 && time.stop_id !== schedule.destination_stop_id)
      .map((time) => stops.get(time.stop_id)?.name)
      .filter(Boolean)
    const source = sources.get(schedule.source_id)
    results.push({
      id: schedule.id,
      routeNumber: schedule.route_number,
      routeName: route?.route_name ?? schedule.route_number,
      operator: operators.get(schedule.operator_id)?.name ?? null,
      origin: stops.get(schedule.origin_stop_id)?.name,
      destination: stops.get(schedule.destination_stop_id)?.name,
      originId: schedule.origin_stop_id,
      destinationId: schedule.destination_stop_id,
      departureTime: schedule.departure_time,
      arrivalTime: schedule.arrival_time,
      durationMinutes: durationMinutes(schedule.departure_time, schedule.arrival_time, schedule.arrival_day_offset),
      intermediateStops: intermediate,
      busType: schedule.bus_type,
      fareLkr: sameDirection ? fare?.fare_lkr ?? null : null,
      fareStatus: sameDirection && fare ? 'VERIFIED' : 'NOT_PUBLISHED',
      operatingDays: schedule.operating_days,
      registrationNumber: null,
      verificationStatus: 'SCHEDULE_VERIFIED',
      sourceUrl: source?.url ?? null,
      verifiedOn: source?.retrieved_on ?? null,
    })
  }

  for (const route of routes) {
    if (!matchesKey(route.origin_stop_id, fromKey) || !matchesKey(route.destination_stop_id, toKey)) continue
    const routeFares = faresByRoute.get(route.id) ?? []
    const classes = routeFares.length ? routeFares : [{ bus_type: null, fare_lkr: null }]
    for (const fare of classes) {
      if (scheduledDirections.has(`${route.id}:${fare.bus_type || ''}`)) continue
      const source = sources.get(route.source_id)
      results.push({
        id: `${route.id}:${fare.bus_type || 'route'}`,
        routeNumber: route.route_number,
        routeName: route.route_name,
        operator: null,
        origin: stops.get(route.origin_stop_id)?.name,
        destination: stops.get(route.destination_stop_id)?.name,
        originId: route.origin_stop_id,
        destinationId: route.destination_stop_id,
        departureTime: null,
        arrivalTime: null,
        durationMinutes: null,
        intermediateStops: [],
        busType: fare.bus_type,
        fareLkr: fare.fare_lkr,
        fareStatus: fare.fare_lkr == null ? 'NOT_PUBLISHED' : 'VERIFIED',
        operatingDays: null,
        registrationNumber: null,
        verificationStatus: route.verification_status,
        sourceUrl: source?.url ?? null,
        verifiedOn: source?.retrieved_on ?? null,
      })
    }
  }

  const sort = query.sort === 'shortest' || query.sort === 'fare' ? query.sort : 'earliest'
  results.sort((first, second) => compareResults(first, second, sort))
  return results.slice(0, 300)
}

function compareResults(first, second, sort) {
  if (sort === 'fare') {
    return (first.fareLkr ?? Number.POSITIVE_INFINITY) - (second.fareLkr ?? Number.POSITIVE_INFINITY)
  }
  if (sort === 'shortest') {
    return (first.durationMinutes ?? Number.POSITIVE_INFINITY) - (second.durationMinutes ?? Number.POSITIVE_INFINITY)
  }
  const firstTime = clockMinutes(first.departureTime)
  const secondTime = clockMinutes(second.departureTime)
  return (firstTime ?? Number.POSITIVE_INFINITY) - (secondTime ?? Number.POSITIVE_INFINITY)
}

export function officialStops(db) {
  return db
    .prepare(
      `SELECT id, name, district, province, name_status AS nameStatus
       FROM bus_stops
       ORDER BY name`,
    )
    .all()
    .map((stop) => ({
      id: stop.id,
      name: stop.name,
      district: stop.district || '',
      province: stop.province || '',
      stopType: 'bus_station',
      dataStatus: 'OFFICIAL',
      nameStatus: stop.nameStatus,
    }))
}

export function coverageReport(db) {
  const routes = db.prepare('SELECT COUNT(*) AS count FROM bus_routes').get().count
  const schedules = db.prepare('SELECT COUNT(*) AS count FROM bus_schedules').get().count
  const operators = db.prepare('SELECT COUNT(*) AS count FROM bus_operators').get().count
  const stops = db.prepare('SELECT COUNT(*) AS count FROM bus_stops').get().count
  const vehicles = db.prepare('SELECT COUNT(*) AS count FROM bus_vehicles').get().count
  const fares = db.prepare('SELECT COUNT(*) AS count FROM route_fares').get().count
  const unresolved = db
    .prepare(`SELECT COUNT(*) AS count FROM bus_stops WHERE name_status = 'UNRESOLVED'`)
    .get().count
  const missingTimetables = db
    .prepare(
      `SELECT COUNT(*) AS count FROM bus_routes
       WHERE id NOT IN (SELECT route_id FROM bus_schedules WHERE route_id IS NOT NULL)`,
    )
    .get().count
  const covered = new Set(
    db
      .prepare(`SELECT DISTINCT district FROM bus_stops WHERE district IS NOT NULL AND district != ''`)
      .all()
      .map((row) => row.district),
  )
  const last = db
    .prepare(
      `SELECT checked_at, status, message, record_count
       FROM verification_logs
       WHERE status = 'IMPORTED'
       ORDER BY checked_at DESC
       LIMIT 1`,
    )
    .get()
  const rejected = db
    .prepare(
      `SELECT record_count FROM verification_logs WHERE status = 'PARTIAL' ORDER BY checked_at DESC LIMIT 1`,
    )
    .get()
  const sources = db.prepare('SELECT id, publisher, title, url, retrieved_on, effective_from, notes FROM data_sources').all()

  return {
    routes,
    schedules,
    operators,
    stops,
    vehicles,
    fares,
    unresolvedNames: unresolved,
    missingTimetables,
    districts: {
      total: DISTRICTS.length,
      covered: DISTRICTS.filter((district) => covered.has(district)),
      missing: DISTRICTS.filter((district) => !covered.has(district)),
    },
    lastUpdate: last ?? null,
    rejectedFragments: rejected?.record_count ?? 0,
    sources,
    gaps: KNOWN_GAPS,
  }
}

export async function checkOfficialSources(db) {
  const sources = db.prepare('SELECT id, url, title FROM data_sources').all()
  const checks = []
  for (const source of sources) {
    try {
      const response = await fetch(source.url, { signal: AbortSignal.timeout(8000) })
      const status = response.ok ? 'REACHABLE' : 'UNAVAILABLE'
      const message = `${source.title} responded with HTTP ${response.status}. Stored routes were not replaced.`
      logVerification(db, source.id, status, message, null)
      checks.push({ id: source.id, status, message })
    } catch (error) {
      const message = `${source.title} could not be reached (${error.name || 'Error'}). Stored routes were kept.`
      logVerification(db, source.id, 'UNAVAILABLE', message, null)
      checks.push({ id: source.id, status: 'UNAVAILABLE', message })
    }
  }
  return checks
}

export function resetOfficialDatabaseForTests() {
  sharedDb = undefined
}
