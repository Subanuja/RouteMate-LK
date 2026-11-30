/**
 * Connects MongoDB only when MONGODB_URI is set.
 * Without that database, live positions are not stored and the site says tracking is unavailable.
 */

import { connectTrackingCollection } from './mongoTrackingStore.js'

let store = null
let databaseConnected = false

export function getTrackingStore() {
  return store
}

export function isTrackingDatabaseConnected() {
  return databaseConnected
}

export function isTrackingProviderConfigured() {
  return Boolean(process.env.TRACKING_INGEST_KEY?.trim())
}

export async function prepareTrackingDatabase() {
  const uri = process.env.MONGODB_URI?.trim() ?? ''
  if (!uri) {
    console.log('Live tracking database is not configured. Live Tracking Currently Unavailable.')
    return
  }

  try {
    const connection = await connectTrackingCollection(uri)
    store = connection.store
    databaseConnected = true
    console.log('Live bus positions are stored in MongoDB.')
  } catch {
    store = null
    databaseConnected = false
    console.error(
      'MongoDB is configured, but live tracking could not connect. Live Tracking Currently Unavailable.',
    )
  }
}
