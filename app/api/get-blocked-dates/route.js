import { getSupabase, dbErrorSummary, isSupabaseConfigured, supabaseUnavailable } from '@/lib/supabase'
import { errorSummary } from '@/lib/utils/logSafe'

export const dynamic = 'force-dynamic'

const NO_CACHE = {
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
}

// Helper function to format date as local date string (YYYY-MM-DD)
const formatLocalDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Public: returns only dates (no booking details).
export async function GET() {
  if (!isSupabaseConfigured()) return supabaseUnavailable()
  try {
    const { data: bookings, error } = await getSupabase()
      .from('strategy_calls')
      .select('preferred_date')
      .in('status', ['pending', 'confirmed'])

    if (error) {
      console.error('get-blocked-dates: query failed:', dbErrorSummary(error))
      return Response.json({ error: 'Failed to fetch bookings' }, { status: 500, headers: NO_CACHE })
    }

    // Each booking blocks its consultation day plus 2 buffer days.
    const blockedDates = new Set()
    for (const booking of bookings || []) {
      const consultationDate = new Date(booking.preferred_date)
      for (let offset = 0; offset < 3; offset++) {
        const day = new Date(consultationDate)
        day.setDate(day.getDate() + offset)
        blockedDates.add(formatLocalDate(day))
      }
    }

    const blockedDatesArray = Array.from(blockedDates).sort()

    return Response.json({
      blockedDates: blockedDatesArray,
      count: blockedDatesArray.length
    }, { headers: NO_CACHE })

  } catch (error) {
    console.error('get-blocked-dates error:', errorSummary(error))
    return Response.json({ error: 'Internal server error' }, { status: 500, headers: NO_CACHE })
  }
}
