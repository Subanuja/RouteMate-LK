/**
 * Chooses Supabase when the server has a project URL and service role key.
 * Otherwise passenger reports stay in the local JSON file so the app still runs.
 */

import dotenv from 'dotenv'
import { createReportStore } from './reportStore.js'
import { createSupabaseReportStore } from './supabaseReportStore.js'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? ''

export const usingSupabase = Boolean(supabaseUrl && supabaseKey)

let store = usingSupabase ? createSupabaseReportStore() : createReportStore()

export const activeReportStore = {
  readAll() {
    return store.readAll()
  },
  add(fields) {
    return store.add(fields)
  },
  insertExisting(report) {
    return store.insertExisting(report)
  },
}

export async function prepareReportDatabase() {
  if (!usingSupabase) {
    console.log(
      'Passenger reports are using local storage. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env to use Supabase.',
    )
    return
  }

  try {
    const remoteReports = await store.readAll()
    if (remoteReports.length === 0) {
      const localReports = await createReportStore().readAll()
      for (const report of [...localReports].reverse()) {
        await store.insertExisting(report)
      }
    }
    console.log('Passenger reports are stored in Supabase.')
  } catch {
    store = createReportStore()
    console.error(
      'Supabase is configured, but passenger reports could not be reached. Reports are saved locally so the page still works. Run server/supabase/schema.sql in the Supabase SQL editor to use Supabase.',
    )
  }
}
