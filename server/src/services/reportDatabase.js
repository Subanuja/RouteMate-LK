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

export const activeReportStore = usingSupabase
  ? createSupabaseReportStore()
  : createReportStore()

export async function prepareReportDatabase() {
  if (!usingSupabase) {
    console.log(
      'Passenger reports are using local storage. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env to use Supabase.',
    )
    return
  }

  try {
    const remoteReports = await activeReportStore.readAll()
    if (remoteReports.length === 0) {
      const localReports = await createReportStore().readAll()
      for (const report of [...localReports].reverse()) {
        await activeReportStore.insertExisting(report)
      }
    }
    console.log('Passenger reports are stored in Supabase.')
  } catch {
    console.error(
      'Supabase is configured, but passenger reports could not be reached. Run server/supabase/schema.sql in the Supabase SQL editor.',
    )
  }
}
