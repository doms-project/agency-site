import { updateOpportunitySchedule } from '@/lib/ghlIntegration'
import { errorSummary } from '@/lib/utils/logSafe'
import { getSupabase, dbErrorSummary, isSupabaseConfigured, supabaseUnavailable } from '@/lib/supabase'
import { isAdminRequest, isSameOrigin, unauthorized } from '@/lib/adminSession'

export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/

// Admin only (middleware checks too; this is the second check).
// Admin rescheduling deliberately skips the availability check so overrides are possible.
export async function POST(request) {
  if (!(await isAdminRequest(request))) return unauthorized()
  if (!isSameOrigin(request)) return Response.json({ success: false, error: 'Forbidden' }, { status: 403 })
  if (!isSupabaseConfigured()) return supabaseUnavailable()

  try {
    const { bookingId, newDate, newTime } = await request.json().catch(() => ({}))

    if (typeof bookingId !== 'string' || !UUID_RE.test(bookingId)) {
      return Response.json({ success: false, error: 'Invalid bookingId' }, { status: 400 })
    }
    if (typeof newDate !== 'string' || !DATE_RE.test(newDate) || Number.isNaN(Date.parse(newDate))) {
      return Response.json({ success: false, error: 'Invalid newDate (YYYY-MM-DD)' }, { status: 400 })
    }
    if (typeof newTime !== 'string' || !TIME_RE.test(newTime)) {
      return Response.json({ success: false, error: 'Invalid newTime (HH:MM)' }, { status: 400 })
    }

    const { data: booking, error: updateError } = await getSupabase()
      .from('strategy_calls')
      .update({ preferred_date: newDate, preferred_time: newTime })
      .eq('id', bookingId)
      .select('id, ghl_opportunity_id')
      .maybeSingle()

    if (updateError) {
      console.error('update-booking-schedule: update failed:', dbErrorSummary(updateError))
      return Response.json({ success: false, error: 'Failed to update schedule in database' }, { status: 500 })
    }
    if (!booking) {
      return Response.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }

    let ghlSynced = false
    if (booking.ghl_opportunity_id) {
      try {
        await updateOpportunitySchedule(booking.ghl_opportunity_id, newDate, newTime)
        ghlSynced = true
      } catch (ghlError) {
        console.error('update-booking-schedule: GHL sync failed:', errorSummary(ghlError))
      }
    }

    return Response.json({
      success: true,
      message: ghlSynced ? 'Schedule updated successfully' : 'Schedule updated (GHL sync skipped)',
      supabaseUpdated: true,
      ghlSynced,
      newDate,
      newTime
    })

  } catch (error) {
    console.error('update-booking-schedule error:', errorSummary(error))
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
