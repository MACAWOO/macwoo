import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

// Server-side Supabase client. Kept in server/utils so `@supabase/supabase-js`
// stays out of the browser bundle for public pages — every public read goes
// through /api/public/* instead of talking to Supabase from the client.
let instance: SupabaseClient | null = null

export function serverSupabase(): SupabaseClient {
  if (instance) return instance

  const url = process.env.SUPABASE_URL || 'https://vewmzejakdfsgsyxdlpa.supabase.co'
  const key = process.env.SUPABASE_KEY || 'sb_publishable_SjN1foafYhhbb3k-DI82Aw_xsjStWt_'

  instance = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  })
  return instance
}

// Shared cache headers for the public read endpoints. Short edge TTL with a
// long stale window: content updates land within a minute, but a cold mobile
// client never waits on Supabase.
export function publicCacheHeaders() {
  return { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' }
}

// Short in-memory cache for public reads, per worker isolate. Stores settled
// data only (never promises: sharing a pending promise across requests hangs
// on workerd). Failed reads are not cached, so errors never stick.
const CACHE_TTL_MS = 60_000
const cache = new Map<string, { at: number, value: unknown }>()

export function cacheGet<T>(key: string): T | undefined {
  const hit = cache.get(key)
  if (!hit) return undefined
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key)
    return undefined
  }
  return hit.value as T
}

export function cacheSet<T>(key: string, value: T): T {
  cache.set(key, { at: Date.now(), value })
  return value
}
