import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { transportStops } from '../data/transportStops.js'
import { createReportHandlers } from '../controllers/reportController.js'
import { createReportStore } from '../services/reportStore.js'

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

describe('passenger reports', () => {
  let directory
  let store
  let handlers

  before(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'routemate-reports-'))
    store = createReportStore(path.join(directory, 'reports.json'))
    handlers = createReportHandlers(store)
  })

  after(async () => {
    await rm(directory, { recursive: true, force: true })
  })

  async function submit(body) {
    const response = mockResponse()
    await handlers.postReport({ body }, response)
    return response
  }

  async function list(query = {}) {
    const response = mockResponse()
    await handlers.getReports({ query }, response)
    return response
  }

  it('does not include fabricated coordinates on demonstration stops', () => {
    for (const stop of transportStops) {
      assert.equal(Object.hasOwn(stop, 'latitude'), false)
      assert.equal(Object.hasOwn(stop, 'longitude'), false)
    }
  })

  it('TEST 17 – creates empty storage when the file is missing', async () => {
    const response = await list()
    assert.equal(response.statusCode, 200)
    assert.deepEqual(response.body.data, [])
    const saved = await readFile(store.filePath, 'utf8')
    assert.deepEqual(JSON.parse(saved), [])
  })

  it('TEST 1 – accepts a valid bus delay report', async () => {
    const response = await submit({
      transportMode: 'bus',
      reportType: 'DELAY',
      serviceId: 'bus-colombo-kandy-0645',
      stopId: 'colombo-fort',
      description: '  The passenger reports a delay.  ',
    })

    assert.equal(response.statusCode, 201)
    assert.equal(response.body.success, true)
    assert.equal(response.body.data.status, 'PENDING_REVIEW')
    assert.equal(response.body.data.source, 'PASSENGER_SUBMITTED')
    assert.match(response.body.data.id, /^[0-9a-f-]{36}$/i)
    assert.ok(response.body.data.reportedAt)
  })

  it('TEST 2 – accepts a valid train delay report', async () => {
    const response = await submit({
      transportMode: 'train',
      reportType: 'DELAY',
      serviceId: 'train-colombo-kandy-0630',
      description: 'The train left the demonstration stop late.',
    })
    assert.equal(response.statusCode, 201)
    assert.equal(response.body.data.status, 'PENDING_REVIEW')
  })

  it('TEST 3 – rejects an invalid transport mode', async () => {
    const response = await submit({
      transportMode: 'taxi',
      reportType: 'DELAY',
      stopId: 'kandy',
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /bus or train/)
  })

  it('TEST 4 – rejects an invalid report type', async () => {
    const response = await submit({
      transportMode: 'bus',
      reportType: 'ACCIDENT',
      stopId: 'kandy',
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /Report type/)
  })

  it('TEST 5 – rejects an unknown stop id', async () => {
    const response = await submit({
      transportMode: 'bus',
      reportType: 'DELAY',
      stopId: 'atlantis',
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /stop/)
  })

  it('TEST 6 – rejects an unknown service id', async () => {
    const response = await submit({
      transportMode: 'bus',
      reportType: 'DELAY',
      serviceId: 'not-a-real-service',
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /service/)
  })

  it('TEST 7 – rejects a report with neither a stop nor a service', async () => {
    const response = await submit({
      transportMode: 'bus',
      reportType: 'OTHER',
      description: 'No location was given.',
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /service or a stop/)
  })

  it('TEST 8 – rejects a description longer than 240 characters', async () => {
    const response = await submit({
      transportMode: 'train',
      reportType: 'OTHER',
      stopId: 'kandy',
      description: 'a'.repeat(241),
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /240/)
  })

  it('TEST 9 and 10 – rejects a passenger-set verified status and keeps pending review', async () => {
    const response = await submit({
      transportMode: 'bus',
      reportType: 'DELAY',
      stopId: 'galle',
      status: 'VERIFIED',
      source: 'OFFICIAL',
    })
    assert.equal(response.statusCode, 400)
    assert.match(response.body.message, /status/)

    const saved = JSON.parse(await readFile(store.filePath, 'utf8'))
    assert.ok(saved.every((report) => report.status === 'PENDING_REVIEW'))
    assert.equal(saved.some((report) => report.status === 'VERIFIED'), false)
  })

  it('TEST 11, 12, 13, 14 and 15 – lists, filters, and sorts newest first', async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
    const newest = await submit({
      transportMode: 'bus',
      reportType: 'CANCELLATION',
      stopId: 'kurunegala',
      description: 'Newest bus report.',
    })

    const all = await list()
    assert.equal(all.statusCode, 200)
    assert.ok(all.body.data.length >= 3)
    assert.equal(all.body.data[0].id, newest.body.data.id)

    const buses = await list({ transportMode: 'bus' })
    assert.ok(buses.body.data.every((report) => report.transportMode === 'bus'))
    assert.ok(buses.body.data.some((report) => report.stopId === 'kurunegala'))

    const trains = await list({ transportMode: 'train' })
    assert.ok(trains.body.data.every((report) => report.transportMode === 'train'))
    assert.equal(trains.body.data.length, 1)

    const atFort = await list({ stopId: 'colombo-fort' })
    assert.equal(atFort.body.data.length, 1)
    assert.equal(atFort.body.data[0].serviceId, 'bus-colombo-kandy-0645')
    assert.equal(atFort.body.data[0].description, 'The passenger reports a delay.')
  })

  it('TEST 16 – keeps reports after a new store reads the same file', async () => {
    const reopened = createReportStore(store.filePath)
    const reports = await reopened.readAll()
    assert.ok(reports.length >= 3)
    assert.ok(reports.every((report) => report.status === 'PENDING_REVIEW'))
  })

  it('TEST 18 – treats corrupted JSON as an empty collection', async () => {
    await writeFile(store.filePath, '{ this is not json', 'utf8')
    const response = await list()
    assert.equal(response.statusCode, 200)
    assert.deepEqual(response.body.data, [])
  })
})
