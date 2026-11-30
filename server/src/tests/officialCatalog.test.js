import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { officialDatabase, searchOfficialBuses, seedOfficialDatabase, coverageReport, importTabularRecords } from '../official/catalog.js'
import { openOfficialDatabase } from '../official/database.js'
import { parseNtcFareMarkdown } from '../official/parseFareTable.js'

function freshDatabase() {
  const db = openOfficialDatabase(':memory:')
  return { db, seed: seedOfficialDatabase(db) }
}

test('the NTC fare extract keeps route 1 Colombo to Kandy fares and does not invent a time', () => {
  const text = fs.readFileSync(
    new URL('../../data/official/ntc-interprovincial-full-fare-2026-07-06.md', import.meta.url),
    'utf8',
  )
  const parsed = parseNtcFareMarkdown(text)
  const route = parsed.records.find(
    (record) =>
      record.routeNumber === '1' &&
      record.originPublished.includes('කාළඹ') &&
      record.destinationPublished === 'මහනුවර',
  )

  assert.ok(route)
  assert.equal(route.normalFareLkr, 521)
  assert.equal(route.luxuryFareLkr, 1018)
  assert.equal(route.semiLuxuryFareLkr, null)
  assert.equal(route.departureTime, undefined)
  assert.ok(parsed.rejected.length > 0)
  assert.ok(parsed.records.length > 400)
})

test('official search returns verified Colombo to Kandy fares without a timetable', () => {
  const { db } = freshDatabase()
  const results = searchOfficialBuses(db, {
    originName: 'Colombo Fort',
    destinationName: 'Kandy',
    departureTime: '00:00',
    sort: 'fare',
  })

  const routeOne = results.filter((result) => result.routeNumber === '1')
  assert.equal(routeOne.length, 2)
  assert.equal(routeOne[0].fareLkr, 521)
  assert.equal(routeOne[0].fareStatus, 'VERIFIED')
  assert.equal(routeOne[0].departureTime, null)
  assert.equal(routeOne[0].arrivalTime, null)
  assert.equal(routeOne[0].operator, null)
  assert.equal(routeOne[0].verificationStatus, 'FARE_VERIFIED_TIMETABLE_NOT_PUBLISHED')
  assert.equal(routeOne[1].fareLkr, 1018)
})

test('the published SLTB Jaffna to Trincomalee timetable is searchable and the reverse fare is not copied onto it', () => {
  const { db } = freshDatabase()
  const outbound = searchOfficialBuses(db, {
    originName: 'Jaffna',
    destinationName: 'Trincomalee',
    departureTime: '06:00',
    sort: 'earliest',
  })

  assert.equal(outbound[0].departureTime, '07:00')
  assert.equal(outbound[0].operator, 'Sri Lanka Transport Board')
  assert.deepEqual(outbound[0].intermediateStops, ['Medawachchiya'])
  assert.equal(outbound[0].fareStatus, 'NOT_PUBLISHED')
  assert.equal(outbound.some((result) => result.departureTime === '04:00'), false)

  const inbound = searchOfficialBuses(db, {
    originName: 'Trincomalee',
    destinationName: 'Jaffna',
    departureTime: '00:00',
    sort: 'fare',
  })
  const normal = inbound.find((result) => result.busType === 'Normal')
  assert.equal(normal.fareLkr, 1092)
  assert.equal(normal.departureTime, null)
})

test('coverage reports every district and does not treat missing timetables as filled', () => {
  const { db, seed } = freshDatabase()
  const report = coverageReport(db)

  assert.equal(report.districts.total, 25)
  assert.equal(report.districts.covered.length + report.districts.missing.length, 25)
  assert.ok(report.districts.covered.includes('Colombo'))
  assert.ok(report.districts.covered.includes('Jaffna'))
  assert.ok(report.missingTimetables > report.schedules)
  assert.equal(report.schedules, 10)
  assert.equal(report.vehicles, 0)
  assert.ok(seed.rejected > 0)
  assert.ok(report.gaps.length >= 5)
})

test('a later import skips a duplicate and rejects an invented fare', () => {
  const { db } = freshDatabase()
  const first = importTabularRecords(
    db,
    [{ route_number: 'EX-TEST', origin: 'Colombo', destination: 'Galle', bus_type: 'Luxury', fare_lkr: '770' }],
    {
      id: 'test-source',
      publisher: 'National Transport Commission',
      title: 'Test import',
      url: 'https://www.ntc.gov.lk/example',
      retrievedOn: '2026-11-30',
    },
  )
  const second = importTabularRecords(
    db,
    [
      { route_number: 'EX-TEST', origin: 'Colombo', destination: 'Galle', bus_type: 'Luxury', fare_lkr: '770' },
      { route_number: 'EX-BAD', origin: 'Colombo', destination: 'Galle', bus_type: 'Luxury', fare_lkr: '-5' },
    ],
    {
      id: 'test-source-2',
      publisher: 'National Transport Commission',
      title: 'Test import 2',
      url: 'https://www.ntc.gov.lk/example-2',
      retrievedOn: '2026-11-30',
    },
  )

  assert.equal(first.routes, 1)
  assert.equal(second.routes, 0)
  assert.equal(second.duplicates, 1)
  assert.equal(second.rejected.length, 1)
  const found = searchOfficialBuses(db, {
    originName: 'Colombo',
    destinationName: 'Galle',
    sort: 'fare',
  }).filter((result) => result.routeNumber === 'EX-TEST')
  assert.equal(found.length, 1)
  assert.equal(found[0].fareLkr, 770)
  assert.equal(found[0].departureTime, null)
})

test('the shared catalog opens', () => {
  const report = coverageReport(officialDatabase())
  assert.ok(report.routes > 400)
})
