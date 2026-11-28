import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  DATA_DISCLAIMER,
  DATA_STATUS,
  MIN_TRANSFER_WAIT_MINUTES,
  SORT_FASTEST,
  SORT_FEWEST_TRANSFERS,
  searchJourneys,
} from '../services/journeyPlanner.js'
import {
  formatDuration,
  parseTimeToMinutes,
} from '../utils/timeUtils.js'
import { validateTransportData } from '../validators/transportDataValidator.js'

function search(overrides = {}) {
  return searchJourneys({
    originStopId: 'colombo-fort',
    destinationStopId: 'kandy',
    departureTime: '06:00',
    transportMode: 'both',
    maxTransfers: 1,
    ...overrides,
  })
}

function assertDemoJourney(journey) {
  assert.equal(journey.dataStatus, DATA_STATUS)
  assert.equal(journey.dataDisclaimer, DATA_DISCLAIMER)
  assert.ok(Array.isArray(journey.legs))
  assert.ok(journey.legs.length >= 1)
  assert.equal(typeof journey.totalDurationMinutes, 'number')
  assert.ok(journey.totalDurationMinutes >= 0)
}

describe('demonstration transport data', () => {
  it('passes validation before the planner runs', () => {
    const result = validateTransportData()
    assert.equal(result.ok, true)
    assert.equal(result.errors.length, 0)
    assert.equal(result.stopCount, 14)
    assert.ok(result.serviceCount >= 12)
  })
})

describe('time helpers', () => {
  it('formats durations in readable English', () => {
    assert.equal(formatDuration(45), '45 minutes')
    assert.equal(formatDuration(60), '1 hour')
    assert.equal(formatDuration(90), '1 hour 30 minutes')
    assert.equal(formatDuration(180), '3 hours')
  })

  it('returns null instead of NaN for invalid times', () => {
    assert.equal(parseTimeToMinutes('25:00'), null)
    assert.equal(parseTimeToMinutes('6:30'), null)
    assert.equal(parseTimeToMinutes('not-a-time'), null)
  })
})

describe('journey planner', () => {
  it('TEST 1 – finds direct train journeys from Colombo Fort to Kandy', () => {
    const result = search({
      destinationStopId: 'kandy',
      transportMode: 'train',
    })

    assert.equal(result.ok, true)
    assert.equal(result.errorType, null)
    assert.ok(result.journeys.length >= 2)

    for (const journey of result.journeys) {
      assertDemoJourney(journey)
      assert.equal(journey.origin.id, 'colombo-fort')
      assert.equal(journey.destination.id, 'kandy')
      assert.ok(journey.legs.every((leg) => leg.transportMode === 'train'))
    }

    const directTrains = result.journeys.filter((journey) => journey.transferCount === 0)
    assert.ok(directTrains.length >= 2)
  })

  it('TEST 2 – finds direct bus journeys from Colombo Fort to Kandy', () => {
    const result = search({
      destinationStopId: 'kandy',
      transportMode: 'bus',
    })

    assert.equal(result.ok, true)
    const directBuses = result.journeys.filter((journey) => journey.transferCount === 0)
    assert.ok(directBuses.length >= 2)
    assert.ok(directBuses.every((journey) => journey.legs[0].transportMode === 'bus'))
  })

  it('TEST 3 – finds a Colombo Fort to Ella journey through Kandy', () => {
    const result = search({
      destinationStopId: 'ella',
      transportMode: 'both',
    })

    assert.equal(result.ok, true)
    assert.ok(result.journeys.length >= 1)

    const viaKandy = result.journeys.filter(
      (journey) =>
        journey.transferCount === 1 &&
        journey.legs[0].destination.id === 'kandy' &&
        journey.legs[1].origin.id === 'kandy',
    )

    assert.ok(viaKandy.length >= 1)
    assert.equal(viaKandy[0].origin.id, 'colombo-fort')
    assert.equal(viaKandy[0].destination.id, 'ella')
    assert.ok(viaKandy[0].totalTransferWaitMinutes >= MIN_TRANSFER_WAIT_MINUTES)
  })

  it('TEST 4 – finds a Colombo Fort to Matara train journey through Galle', () => {
    const result = search({
      destinationStopId: 'matara',
      transportMode: 'train',
    })

    assert.equal(result.ok, true)
    const viaGalle = result.journeys.filter(
      (journey) =>
        journey.transferCount === 1 &&
        journey.legs[0].destination.id === 'galle' &&
        journey.legs[1].origin.id === 'galle' &&
        journey.legs.every((leg) => leg.transportMode === 'train'),
    )

    assert.ok(viaGalle.length >= 1)
    assert.equal(viaGalle[0].destination.id, 'matara')
  })

  it('TEST 5 – finds a Kurunegala to Polonnaruwa bus journey through Dambulla', () => {
    const result = search({
      originStopId: 'kurunegala',
      destinationStopId: 'polonnaruwa',
      transportMode: 'bus',
    })

    assert.equal(result.ok, true)
    const viaDambulla = result.journeys.find(
      (journey) =>
        journey.transferCount === 1 &&
        journey.legs[0].destination.id === 'dambulla' &&
        journey.legs[1].origin.id === 'dambulla',
    )

    assert.ok(viaDambulla)
    assert.ok(viaDambulla.legs.every((leg) => leg.transportMode === 'bus'))
    assert.equal(viaDambulla.departureTime, '07:00')
    assert.equal(viaDambulla.arrivalTime, '10:20')
    assert.equal(viaDambulla.totalDurationMinutes, 200)
    assert.equal(viaDambulla.totalTransferWaitMinutes, 20)
  })

  it('TEST 6 – finds a direct Anuradhapura to Jaffna train', () => {
    const result = search({
      originStopId: 'anuradhapura',
      destinationStopId: 'jaffna',
      transportMode: 'train',
    })

    assert.equal(result.ok, true)
    assert.ok(result.journeys.length >= 1)
    assert.equal(result.journeys[0].transferCount, 0)
    assert.equal(result.journeys[0].legs[0].transportMode, 'train')
    assert.equal(result.journeys[0].departureTime, '08:00')
    assert.equal(result.journeys[0].arrivalTime, '13:30')
    assert.equal(result.journeys[0].totalDurationMinutes, 330)
  })

  it('TEST 7 – rejects the same origin and destination', () => {
    const result = search({
      originStopId: 'colombo-fort',
      destinationStopId: 'colombo-fort',
    })

    assert.equal(result.ok, false)
    assert.equal(result.errorType, 'INVALID_SEARCH')
    assert.equal(result.journeys.length, 0)
    assert.match(result.message, /different/i)
  })

  it('TEST 8 – returns a no-route result from Batticaloa to Galle without crashing', () => {
    const result = search({
      originStopId: 'batticaloa',
      destinationStopId: 'galle',
      transportMode: 'both',
    })

    assert.equal(result.ok, true)
    assert.equal(result.errorType, 'NO_ROUTE')
    assert.equal(result.journeys.length, 0)
    assert.match(result.message, /no demonstration journey/i)
  })

  it('TEST 9 – filters bus-only and train-only searches', () => {
    const busResult = search({
      destinationStopId: 'kandy',
      transportMode: 'bus',
    })
    const trainResult = search({
      destinationStopId: 'kandy',
      transportMode: 'train',
    })

    assert.ok(busResult.journeys.length >= 1)
    assert.ok(trainResult.journeys.length >= 1)
    assert.ok(
      busResult.journeys.every((journey) =>
        journey.legs.every((leg) => leg.transportMode === 'bus'),
      ),
    )
    assert.ok(
      trainResult.journeys.every((journey) =>
        journey.legs.every((leg) => leg.transportMode === 'train'),
      ),
    )
  })

  it('TEST 10 – rejects a transfer with less than 15 minutes of waiting time', () => {
    const result = search({
      destinationStopId: 'ella',
      transportMode: 'train',
      departureTime: '06:30',
    })

    assert.equal(result.ok, true)

    const tightConnection = result.journeys.filter(
      (journey) =>
        journey.legs.length === 2 &&
        journey.legs[0].arrivalTime === '09:45' &&
        journey.legs[1].departureTime === '09:55',
    )

    assert.equal(tightConnection.length, 0)
    assert.ok(
      result.journeys
        .filter((journey) => journey.transferCount === 1)
        .every((journey) => journey.totalTransferWaitMinutes >= MIN_TRANSFER_WAIT_MINUTES),
    )
  })

  it('accepts a search when the departure time is left empty', () => {
    const result = search({ departureTime: '' })

    assert.equal(result.ok, true)
    assert.ok(result.journeys.length > 0)
    const departures = result.journeys.map((journey) => journey.departureTime)
    assert.equal(departures.includes('05:00'), true)
  })

  it('TEST 11 – excludes services that leave before the requested departure time', () => {
    const result = search({
      destinationStopId: 'kandy',
      transportMode: 'train',
      departureTime: '07:00',
      maxTransfers: 0,
    })

    assert.equal(result.ok, true)
    const departures = result.journeys.map((journey) => journey.departureTime)
    assert.ok(departures.includes('08:00'))
    assert.equal(departures.includes('05:00'), false)
    assert.equal(departures.includes('06:00'), false)
    assert.equal(departures.includes('06:30'), false)
    assert.ok(
      result.journeys.every(
        (journey) => parseTimeToMinutes(journey.departureTime) >= parseTimeToMinutes('07:00'),
      ),
    )
  })

  it('TEST 12 – ranks fastest and fewest-transfer journeys in the correct order', () => {
    const fastest = search({
      destinationStopId: 'ella',
      transportMode: 'train',
      sortBy: SORT_FASTEST,
    })
    const fewest = search({
      destinationStopId: 'ella',
      transportMode: 'train',
      sortBy: SORT_FEWEST_TRANSFERS,
    })

    assert.ok(fastest.journeys.length >= 2)
    assert.ok(fewest.journeys.length >= 2)

    for (let index = 1; index < fastest.journeys.length; index += 1) {
      assert.ok(
        fastest.journeys[index - 1].totalDurationMinutes <=
          fastest.journeys[index].totalDurationMinutes,
      )
    }

    for (let index = 1; index < fewest.journeys.length; index += 1) {
      const previous = fewest.journeys[index - 1]
      const current = fewest.journeys[index]
      if (previous.transferCount === current.transferCount) {
        assert.ok(previous.totalDurationMinutes <= current.totalDurationMinutes)
      } else {
        assert.ok(previous.transferCount < current.transferCount)
      }
    }

    assert.equal(fewest.journeys[0].transferCount, 0)
    assert.ok(fastest.journeys[0].totalDurationMinutes < fewest.journeys[0].totalDurationMinutes)
    assert.ok(fastest.journeys[0].transferCount >= 1)
  })
})
