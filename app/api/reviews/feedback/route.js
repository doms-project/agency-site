import { NextResponse } from 'next/server';
import { errorSummary } from '@/lib/utils/logSafe'
import { validateReviewToken, markTokenUsed } from '@/lib/reviewTokens';
import { processNegativeReview } from '@/lib/reviewProcessor';
import { getSupabase, dbErrorSummary, isSupabaseConfigured, supabaseUnavailable } from '@/lib/supabase';

export async function POST(request) {
  try {
    const body = await request.json();
    const { rating, name, email, phone, message, token } = body;

    // Validate required fields
    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Name is required for review submissions' },
        { status: 400 }
      );
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: 'Feedback message is required' },
        { status: 400 }
      );
    }

    if (rating > 3) {
      return NextResponse.json(
        { error: 'This form is only for negative reviews (1-3 stars)' },
        { status: 400 }
      );
    }

    const isGeneralFeedback = token === 'feedback';
    const dbReady = isSupabaseConfigured();
    // Real review tokens live in the database; without it they cannot be checked.
    if (!isGeneralFeedback && !dbReady) return supabaseUnavailable();

    let tokenData = null;
    if (isGeneralFeedback) {
      // For general feedback reviews, create a mock token data
      tokenData = {
        id: `feedback-${Date.now()}`,
        project_type: 'general-feedback',
        client_name: name.trim(), // Now required
        client_email: email || null,
        client_phone: phone || null
      };
    } else {
      // Validate real token
      tokenData = await validateReviewToken(token);
    }

    // Process the negative review
    const result = await processNegativeReview({
      rating,
      name,
      email,
      phone,
      message,
      tokenData
    });

    // Mark token as used (only for real tokens)
    if (!isGeneralFeedback) {
      await markTokenUsed(token);
    }

    // Save submission record (for all reviews - analytics & tracking). Non-blocking: the review
    // is already in HighLevel, so a database problem is only logged (without personal data).
    const { error: insertError } = !dbReady
      ? { error: { message: 'Supabase not configured, submission not saved' } }
      : await getSupabase().from('review_submissions').insert({
      token_id: tokenData.id,
      rating,
      feedback: message,
      contact_id: result.contactId,
      is_negative: true,
      is_anonymous: false, // feedback reviews require name, so not anonymous
      ghl_opportunity_id: result.opportunityId,
      client_name: name.trim(), // Now required and trimmed
      client_email: email || null,
      client_phone: phone || null,
      project_type: tokenData.project_type,
      project_id: tokenData.project_id
    });
    if (insertError) {
      console.error('reviews/feedback: submission insert failed:', dbErrorSummary(insertError));
    }

    return NextResponse.json({
      success: true,
      contactId: result.contactId,
      opportunityId: result.opportunityId
    });

  } catch (error) {
    console.error('Feedback submission error:', errorSummary(error));

    if (error.message.includes('Invalid or expired review token')) {
      return NextResponse.json(
        { error: 'Invalid or expired review token' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to process feedback' },
      { status: 500 }
    );
  }
}