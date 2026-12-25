import { defineEventHandler, setResponseHeaders } from 'h3'
import { serverSupabase, publicCacheHeaders, cacheGet, cacheSet } from '../../utils/supabase'

export default defineEventHandler(async (event) => {
  setResponseHeaders(event, publicCacheHeaders())

  const cached = cacheGet<unknown>('categories')
  if (cached) return cached

  const { data, error } = await serverSupabase()
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('Error fetching categories:', error)
    return []
  }

  return cacheSet('categories', data || [])
})
