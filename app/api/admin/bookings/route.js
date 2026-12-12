import { getSupabase, dbErrorSummary, isSupabaseConfigured, supabaseUnavailable } from '@/lib/supabase'
import { errorSummary } from '@/lib/utils/logSafe'
import { isAdminRequest, unauthorized } from '@/lib/adminSession'

export const dynamic = 'force-dynamic'

const COLUMNS = [
  'id', 'contact_name', 'contact_email', 'contact_phone', 'preferred_date', 'preferred_time',
  'timezone', 'notes', 'status', 'duration', 'confirmed_at', 'completed_at', 'created_at', 'updated_at'
].join(', ')

// Admin only (middleware checks too; this is the second check).
export async function GET(request) {
  if (!(await isAdminRequest(request))) return unauthorized()
  if (!isSupabaseConfigured()) return supabaseUnavailable()

  try {
    const { data, error } = await getSupabase()
      .from('strategy_calls')
      .select(COLUMNS)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('admin bookings: query failed:', dbErrorSummary(error))
      return Response.json({ success: false, error: 'Failed to load bookings' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
    }
    return Response.json({ success: true, bookings: data || [] }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('admin bookings error:', errorSummary(error))
    return Response.json({ success: false, error: 'Failed to load bookings' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
}
