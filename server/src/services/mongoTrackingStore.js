/**
 * Live GPS reports in MongoDB.
 * Old reports expire so a stale bus is not treated as a current position.
 */

const COLLECTION = 'bus_positions'

export function createMongoTrackingStore(collection) {
  return {
    async ensureIndexes() {
      await collection.createIndex({ vehicleId: 1 }, { unique: true })
      await collection.createIndex({ recordedAt: 1 }, { expireAfterSeconds: 60 * 60 })
    },

    async upsert(position) {
      await collection.updateOne({ vehicleId: position.vehicleId }, { $set: position }, { upsert: true })
      return position
    },

    async findFresh({ routeNumber, cutoff }) {
      const query = {
        dataKind: 'LIVE_GPS',
        recordedAt: { $gte: cutoff.toISOString() },
      }
      if (routeNumber) query.routeNumber = routeNumber
      return collection.find(query).toArray()
    },

    async findLatest({ routeNumber }) {
      const query = { dataKind: 'LIVE_GPS' }
      if (routeNumber) query.routeNumber = routeNumber
      const rows = await collection.find(query).sort({ recordedAt: -1 }).limit(1).toArray()
      return rows[0] ?? null
    },
  }
}

export async function connectTrackingCollection(uri) {
  const { MongoClient } = await import('mongodb')
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 4000 })
  await client.connect()
  const collection = client.db().collection(COLLECTION)
  const store = createMongoTrackingStore(collection)
  await store.ensureIndexes()
  return { client, store }
}
