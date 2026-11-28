/**
 * Server-only Supabase client.
 * The service role key bypasses row security, so it must stay in server/.env
 * and must never be exposed as a VITE_ variable or sent to the browser.
 */

import { createClient } from '@supabase/supabase-js'

let client

export function getSupabase() {
  if (client) return client

  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) {
    throw new Error('Supabase is not configured.')
  }

  client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
  return client
}
