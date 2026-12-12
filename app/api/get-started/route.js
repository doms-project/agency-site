import { NextResponse } from 'next/server'
import { errorSummary } from '@/lib/utils/logSafe'
import { createContact, createOpportunity } from '@/lib/ghlIntegration'
import { addContactNote, buildGetStartedNote, getStartedFields } from '@/lib/ghlGetStarted'
import { cleanAttribution } from '@/lib/attribution'
import { formatPhoneNumber } from '@/lib/utils/phoneFormatter'
import { getSupabase, dbErrorSummary, isSupabaseConfigured } from '@/lib/supabase'
import { generateReviewToken } from '@/lib/reviewTokens'

// Don't let a slow database hold up the visitor's submission.
const SUPABASE_TIMEOUT_MS = 5000

export async function POST(request) {
  try {
    const body = await request.json()
    
    // Extract form data
    const {
      firstName,
      lastName,
      email,
      phone,
      message,
      preferredDate,
      preferredTime,
      timezone,
      agreeToTerms
    } = body

    // Validate required fields
    if (!firstName || !phone || !email) {
      return NextResponse.json(
        { error: 'First Name, Phone, and Email are required fields' },
        { status: 400 }
      )
    }

    // Validate time selection fields
    if (!preferredDate || !preferredTime) {
      return NextResponse.json(
        { error: 'Please select your preferred date and time for the strategy call' },
        { status: 400 }
      )
    }

    if (!agreeToTerms) {
      return NextResponse.json(
        { error: 'You must agree to the terms and conditions' },
        { status: 400 }
      )
    }

    // Validate minimum notice period for strategy consultations
    try {
      const now = new Date()
      const bookingDateTime = new Date(`${preferredDate}T${preferredTime}`)
      const timeDiffHours = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60)

      // Check if this is a same-day booking
      const today = new Date().toISOString().split('T')[0]
      const isSameDay = preferredDate === today

      if (isSameDay) {
        const MINIMUM_NOTICE_HOURS = 6 // Strategy consultations require preparation time

        if (timeDiffHours < MINIMUM_NOTICE_HOURS) {
          // Calculate next available time (6 hours from now)
          const nextAvailable = new Date(now.getTime() + (MINIMUM_NOTICE_HOURS * 60 * 60 * 1000))
          const nextAvailableTime = nextAvailable.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          })

          // Find next available date (tomorrow)
          const tomorrow = new Date(now)
          tomorrow.setDate(tomorrow.getDate() + 1)
          const tomorrowFormatted = tomorrow.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })

          return NextResponse.json(
            {
              error: `Strategy consultations require ${MINIMUM_NOTICE_HOURS} hours advance notice for proper preparation. Next available: ${tomorrowFormatted} at 8:00 AM, or today after ${nextAvailableTime}.`
            },
            { status: 400 }
          )
        }
      }
    } catch (error) {
      console.error('Time validation error:', errorSummary(error))
      // Continue with booking if time validation fails (don't block legitimate bookings)
    }

    // Check availability before proceeding (includes 3-day block check)
    // TEMPORARILY BYPASSED FOR DEBUGGING - Availability check failing despite Supabase keys
    /*
    try {
      const availabilityResponse = await fetch(`/api/check-availability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: preferredDate,
          time: preferredTime,
          checkSingleTime: true,
          timezone: timezone
        }),
      })

      const availabilityResult = await availabilityResponse.json()

      if (!availabilityResponse.ok || !availabilityResult.available) {
        return NextResponse.json(
          { error: availabilityResult.message || 'Sorry, this time slot is no longer available. Please select another time.' },
          { status: 409 }
        )
      }
    } catch (error) {
      console.error('Availability verification error:', error)
      return NextResponse.json(
        { error: 'Unable to verify time availability. Please try again.' },
        { status: 500 }
      )
    }
    */

    // Format phone number to E.164 format
    const formattedPhone = formatPhoneNumber(phone)
    const contactName = `${firstName} ${lastName || ''}`.trim()
    const tz = timezone || 'America/New_York'

    // 1. HighLevel contact first: this is the lead. If it fails, the submission fails.
    const contactData = {
      ownerContact: contactName,
      email: email.trim(),
      phone: formattedPhone,
      businessName: '',
      businessAddress: '',
      source: 'Get Started Form',
      tags: ['Get Started Form', 'Strategy Call', 'New Lead']
      // Scheduling details go on the opportunity (fields by id) and in the contact note, not on the contact.
    }

    let contact
    try {
      contact = await createContact(contactData)
    } catch (error) {
      console.error('get-started: GHL contact creation failed:', errorSummary(error))
      return NextResponse.json(
        { error: 'We could not submit your request. Please try again.' },
        { status: 500 }
      )
    }

    // 2. HighLevel opportunity (optional: the contact already exists). The Get Started answers go in
    //    its custom fields by id (lib/ghlGetStartedFields.json); nothing else is filled from this form.
    const gsMessage = message || `Get Started Form Submission - Agreed to Terms: ${agreeToTerms ? 'Yes' : 'No'}`
    let opportunity = null
    if (contact?.id) {
      const opportunityData = {
        ownerContact: contactName, // opportunity name: "Strategy Call - <name>"
        source: 'Get Started Form',
        customFieldsById: getStartedFields({
          preferredDate,
          preferredTime,
          timezone: tz,
          message: gsMessage,
          bookingStatus: 'pending'
        })
      }
      try {
        // Use different stage ID for Get Started form (if set in env)
        const stageId = process.env.GHL_STAGE_ID_GET_STARTED || process.env.GHL_STAGE_ID_OTHER_FORMS || null
        opportunity = await createOpportunity(contact.id, opportunityData, [], null, stageId)
      } catch (error) {
        console.error('get-started: GHL opportunity creation failed:', errorSummary(error))
      }
    }

    // 3. Booking record in Supabase. Non-blocking: the lead is already in HighLevel, so a
    //    database problem is logged (without personal data) and the visitor still succeeds.
    let bookingRecord = null
    if (!isSupabaseConfigured()) {
      console.warn('get-started: Supabase not configured, booking not saved (lead is in HighLevel)')
    } else try {
      const { data, error } = await getSupabase()
        .from('strategy_calls')
        .insert({
          contact_name: contactName,
          contact_email: email.trim(),
          contact_phone: formattedPhone,
          preferred_date: preferredDate,
          preferred_time: preferredTime,
          timezone: tz,
          notes: message || 'Strategy consultation requested via website form (includes 2-day follow-up buffer)',
          status: 'pending',
          duration: 30, // 30-minute consultation
          ghl_contact_id: contact?.id || null,
          ghl_opportunity_id: opportunity?.id || null
        })
        .select('id')
        .abortSignal(AbortSignal.timeout(SUPABASE_TIMEOUT_MS))
        .single()
      if (error) {
        console.error('get-started: booking insert failed:', dbErrorSummary(error))
      } else {
        bookingRecord = data
      }
    } catch (error) {
      console.error('get-started: booking insert error:', errorSummary(error))
    }

    // 4. One readable note on the contact (after the opportunity and the booking, so it can carry the
    //    booking id). A note failure is logged and does not fail the request.
    if (contact?.id) {
      try {
        await addContactNote(contact.id, buildGetStartedNote({
          preferredDate,
          preferredTime,
          timezone: tz,
          message,
          agreeToTerms,
          bookingId: bookingRecord?.id,
          attribution: cleanAttribution(body.attribution) // first-touch UTM / landing URL / referrer
        }))
      } catch (error) {
        console.error('get-started: GHL note failed:', errorSummary(error))
      }
    }

    // 5. Review token for later feedback (needs the booking; non-blocking).
    let reviewToken = null
    if (bookingRecord) {
      try {
        reviewToken = await generateReviewToken({
          name: contactName,
          email: email,
          phone: formattedPhone,
          projectId: bookingRecord.id,
          projectType: 'strategy-call'
        })
      } catch (error) {
        console.error('get-started: review token failed:', dbErrorSummary(error))
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Strategy call scheduled successfully!',
      contactId: contact?.id || null,
      bookingId: bookingRecord?.id || null,
      reviewToken: reviewToken?.token || null,
      scheduledDate: preferredDate,
      scheduledTime: preferredTime,
      timezone: tz
    })
  } catch (error) {
    console.error('Get Started submission error:', errorSummary(error))

    return NextResponse.json(
      { error: 'An error occurred while processing your submission. Please try again.' },
      { status: 500 }
    )
  }
}
