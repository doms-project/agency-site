// Server-only Supabase client.
// Uses SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (an sb_secret_ key, which bypasses RLS).
// The tables have RLS on and no grants for anon/authenticated, so this is the only way in.
// Importing this file from a client component fails the build ('server-only').
import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { redact } from '@/lib/utils/logSafe'

let client = null

// False when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are missing (e.g. a preview before the
// vars are added). Importing this file never throws; only getSupabase() does.
export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
}

// Standard answer for routes that cannot work without the database.
export function supabaseUnavailable() {
  return Response.json(
    { success: false, error: 'Booking database is not configured' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  )
}

export function getSupabase() {
  if (client) return client

  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)')
  }
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Never let Next.js cache database reads.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  })
  return client
}

// Short, PII-free description of a Supabase/PostgREST error for logs.
export function dbErrorSummary(error) {
  if (!error) return 'unknown error'
  return redact([error.code, error.message].filter(Boolean).join(' ')) || 'unknown error'
}
