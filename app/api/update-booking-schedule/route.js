import { addContactNote, buildRescheduleNote, syncBookingSchedule } from '@/lib/ghlGetStarted'
import { errorSummary } from '@/lib/utils/logSafe'
import { getSupabase, dbErrorSummary, isSupabaseConfigured, supabaseUnavailable } from '@/lib/supabase'
import { isAdminRequest, isSameOrigin, unauthorized } from '@/lib/adminSession'

export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
const DEFAULT_TIMEZONE = 'America/New_York'

function isTimeZone(value) {
  if (typeof value !== 'string' || !value || value.length > 64) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  } catch {
    return false
  }
}

// Admin only (middleware checks too; this is the second check).
// Admin rescheduling deliberately skips the availability check so overrides are possible.
export async function POST(request) {
  if (!(await isAdminRequest(request))) return unauthorized()
  if (!isSameOrigin(request)) return Response.json({ success: false, error: 'Forbidden' }, { status: 403 })
  if (!isSupabaseConfigured()) return supabaseUnavailable()

  try {
    // newTimezone is optional (IANA name); without it the booking keeps its current timezone.
    const { bookingId, newDate, newTime, newTimezone } = await request.json().catch(() => ({}))

    if (typeof bookingId !== 'string' || !UUID_RE.test(bookingId)) {
      return Response.json({ success: false, error: 'Invalid bookingId' }, { status: 400 })
    }
    if (typeof newDate !== 'string' || !DATE_RE.test(newDate) || Number.isNaN(Date.parse(newDate))) {
      return Response.json({ success: false, error: 'Invalid newDate (YYYY-MM-DD)' }, { status: 400 })
    }
    if (typeof newTime !== 'string' || !TIME_RE.test(newTime)) {
      return Response.json({ success: false, error: 'Invalid newTime (HH:MM)' }, { status: 400 })
    }
    if (newTimezone !== undefined && newTimezone !== null && newTimezone !== '' && !isTimeZone(newTimezone)) {
      return Response.json({ success: false, error: 'Invalid newTimezone (IANA name, e.g. America/New_York)' }, { status: 400 })
    }

    const db = getSupabase()
    // Current values first, for the "Rescheduled from X to Y" note and the HighLevel ids.
    const { data: before, error: readError } = await db
      .from('strategy_calls')
      .select('id, preferred_date, preferred_time, timezone, ghl_opportunity_id, ghl_contact_id')
      .eq('id', bookingId)
      .maybeSingle()
    if (readError) {
      console.error('update-booking-schedule: read failed:', dbErrorSummary(readError))
      return Response.json({ success: false, error: 'Failed to update schedule in database' }, { status: 500 })
    }
    if (!before) {
      return Response.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }
    const timezone = newTimezone || before.timezone || DEFAULT_TIMEZONE

    const { data: booking, error: updateError } = await db
      .from('strategy_calls')
      .update({ preferred_date: newDate, preferred_time: newTime, ...(newTimezone ? { timezone: newTimezone } : {}) })
      .eq('id', bookingId)
      .select('id, ghl_opportunity_id, ghl_contact_id')
      .maybeSingle()

    if (updateError) {
      console.error('update-booking-schedule: update failed:', dbErrorSummary(updateError))
      return Response.json({ success: false, error: 'Failed to update schedule in database' }, { status: 500 })
    }
    if (!booking) {
      return Response.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }

    // HighLevel: preferred date, time and timezone on the opportunity, plus a short note on the contact.
    // Without a ghl_opportunity_id nothing is sent (same as before).
    let ghlSynced = false
    let noteAdded = false
    if (booking.ghl_opportunity_id) {
      try {
        await syncBookingSchedule(booking.ghl_opportunity_id, { date: newDate, time: newTime, timezone })
        ghlSynced = true
      } catch (ghlError) {
        console.error('update-booking-schedule: GHL sync failed:', errorSummary(ghlError))
      }
      if (booking.ghl_contact_id) {
        try {
          await addContactNote(booking.ghl_contact_id, buildRescheduleNote(
            { date: before.preferred_date, time: before.preferred_time, timezone: before.timezone },
            { date: newDate, time: newTime, timezone }
          ))
          noteAdded = true
        } catch (noteError) {
          console.error('update-booking-schedule: GHL note failed:', errorSummary(noteError))
        }
      }
    }

    return Response.json({
      success: true,
      message: ghlSynced ? 'Schedule updated successfully' : 'Schedule updated (GHL sync skipped)',
      supabaseUpdated: true,
      ghlSynced,
      noteAdded,
      newDate,
      newTime,
      timezone
    })

  } catch (error) {
    console.error('update-booking-schedule error:', errorSummary(error))
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
