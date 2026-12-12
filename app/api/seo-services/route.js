import { NextResponse } from 'next/server'
import { errorSummary } from '@/lib/utils/logSafe'
import { createContact, createOpportunity } from '@/lib/ghlIntegration'
import { formatPhoneNumber } from '@/lib/utils/phoneFormatter'
import { addAttributionNote } from '@/lib/ghlAttributionNote'

export async function POST(request) {
  try {
    const body = await request.json()
    
    // Extract form data
    const {
      firstName,
      lastName,
      email,
      phone,
      businessName,
      businessAddress,
      websiteUrl,
      currentRanking,
      targetKeywords,
      seoServices,
      message
    } = body

    // Validate required fields
    if (!firstName || !phone || !email) {
      return NextResponse.json(
        { error: 'First Name, Phone, and Email are required fields' },
        { status: 400 }
      )
    }

    // Format phone number to E.164 format
    const formattedPhone = formatPhoneNumber(phone)

    // Prepare contact data with SEO Services tag
    const contactData = {
      ownerContact: `${firstName} ${lastName || ''}`.trim(),
      email: email.trim(),
      phone: formattedPhone,
      businessName: businessName || '',
      businessAddress: businessAddress || '',
      source: 'SEO Services Form',
      tags: ['SEO Services Form', 'New Lead']
    }

    // Create contact in GoHighLevel
    let contact
    try {
      console.log('📞 Attempting to create SEO Services contact in GHL...')
      
      contact = await createContact(contactData)
      
      console.log('✅ Contact created successfully!')
      console.log('   Contact ID:', contact?.id)
    } catch (error) {
      console.error('❌ Error creating contact in GHL:')
      console.error('   Error:', errorSummary(error))
      return NextResponse.json(
        { error: `Failed to create contact: ${error.message}` },
        { status: 500 }
      )
    }

    // Prepare opportunity data with SEO services details
    // Note: Using SEO-specific field names to map to GHL fields with SEO_ prefix
    const opportunityData = {
      businessName: businessName || 'New Business', // Keep for opportunity name
      ownerContact: contactData.ownerContact,
      email: email,
      phone: phone,
      // SEO-specific field mappings for GHL custom fields
      seoBusinessName: businessName || '',
      seoBusinessAddress: businessAddress || '',
      seoWebsiteUrl: websiteUrl || '',
      seoMessage: message || '',
      // SEO Services specific fields
      seoCurrentRanking: currentRanking || '',
      seoTargetKeywords: targetKeywords || '',
      seoServicesNeeded: Array.isArray(seoServices) ? seoServices.join(', ') : (seoServices || ''),
      source: 'SEO Services Form'
    }

    // Create opportunity in GoHighLevel if contact was created
    if (contact && contact.id) {
      try {
        console.log('🎯 Attempting to create SEO Services opportunity in GHL...')
        console.log('   Contact ID:', contact.id)
        // Use different stage ID for SEO Services form (if set in env)
        const stageId = process.env.GHL_STAGE_ID_SEO_SERVICES || process.env.GHL_STAGE_ID_OTHER_FORMS || null
        const opportunity = await createOpportunity(contact.id, opportunityData, [], null, stageId)
        console.log('✅ Opportunity created successfully!')
        console.log('   Opportunity ID:', opportunity?.id || 'N/A')
      } catch (error) {
        console.error('❌ Error creating opportunity in GHL:')
        console.error('   Error:', errorSummary(error))
        // Continue even if opportunity creation fails
      }
    }

    // First-touch UTM / landing URL / referrer (validated server-side) as a note on the contact.
    // Never fails the request.
    await addAttributionNote(contact?.id, body.attribution, 'SEO Services form')

    return NextResponse.json({
      success: true,
      message: 'SEO Services form submitted successfully',
      contactId: contact?.id || null
    })
  } catch (error) {
    console.error('SEO Services submission error:', errorSummary(error))
    
    return NextResponse.json(
      { error: error.message || 'An error occurred while processing your submission. Please try again.' },
      { status: 500 }
    )
  }
}

