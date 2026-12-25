import { defineEventHandler, setResponseHeaders } from 'h3'
import { serverSupabase, publicCacheHeaders, cacheGet, cacheSet } from '../../utils/supabase'
import { defaultPageSettings, mapDbToPageSettings } from '../../../shared/page-settings'

export default defineEventHandler(async (event) => {
  setResponseHeaders(event, publicCacheHeaders())

  const cached = cacheGet<unknown>('page-settings')
  if (cached) return cached

  const { data, error } = await serverSupabase()
    .from('page_settings')
    .select('*')
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('Error fetching page settings:', error)
    return { ...defaultPageSettings }
  }

  return cacheSet('page-settings', data ? mapDbToPageSettings(data) : { ...defaultPageSettings })
})
