import { syncBookingStatus } from '@/lib/ghlGetStarted'
import { errorSummary } from '@/lib/utils/logSafe'
import { getSupabase, dbErrorSummary, isSupabaseConfigured, supabaseUnavailable } from '@/lib/supabase'
import { isAdminRequest, isSameOrigin, unauthorized } from '@/lib/adminSession'

export const dynamic = 'force-dynamic'

const STATUSES = ['pending', 'confirmed', 'cancelled', 'completed']
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Admin only (middleware checks too; this is the second check).
export async function POST(request) {
  if (!(await isAdminRequest(request))) return unauthorized()
  if (!isSameOrigin(request)) return Response.json({ success: false, error: 'Forbidden' }, { status: 403 })
  if (!isSupabaseConfigured()) return supabaseUnavailable()

  try {
    const { bookingId, newStatus } = await request.json().catch(() => ({}))

    if (typeof bookingId !== 'string' || !UUID_RE.test(bookingId)) {
      return Response.json({ success: false, error: 'Invalid bookingId' }, { status: 400 })
    }
    if (!STATUSES.includes(newStatus)) {
      return Response.json({ success: false, error: `newStatus must be one of: ${STATUSES.join(', ')}` }, { status: 400 })
    }

    const { data: booking, error: updateError } = await getSupabase()
      .from('strategy_calls')
      .update({ status: newStatus })
      .eq('id', bookingId)
      .select('id, ghl_opportunity_id, contact_name')
      .maybeSingle()

    if (updateError) {
      console.error('update-booking-status: update failed:', dbErrorSummary(updateError))
      return Response.json({ success: false, error: 'Failed to update status in database' }, { status: 500 })
    }
    if (!booking) {
      return Response.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }

    if (!booking.ghl_opportunity_id) {
      return Response.json({
        success: true,
        message: 'Status updated but no GHL opportunity to sync',
        supabaseUpdated: true,
        ghlSynced: false
      })
    }

    try {
      // Only the Booking Status field and the opportunity name; the opportunity's own status is kept.
      await syncBookingStatus(booking.ghl_opportunity_id, booking.contact_name, newStatus)
    } catch (ghlError) {
      console.error('update-booking-status: GHL sync failed:', errorSummary(ghlError))
      return Response.json({
        success: true,
        message: 'Status updated but GHL sync failed',
        supabaseUpdated: true,
        ghlSynced: false
      })
    }

    return Response.json({
      success: true,
      message: 'Status updated successfully',
      supabaseUpdated: true,
      ghlSynced: true
    })

  } catch (error) {
    console.error('update-booking-status error:', errorSummary(error))
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
