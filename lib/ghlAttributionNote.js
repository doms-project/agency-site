/**
 * First-touch attribution (UTMs, landing URL, referrer) as a note on the HighLevel contact, for the
 * forms that have no audit-style custom fields for it. Server only. No new HighLevel fields are used.
 */
import { attributionNote, cleanAttribution } from './attribution.js'
import { addContactNote } from './ghlGetStarted.js'
import { errorSummary } from './utils/logSafe.js'

/**
 * Validates `raw` (object or JSON string from the request) and adds one note to the contact.
 * Never throws: a failed note is logged (no personal data) and the form still succeeds.
 * @returns {Promise<boolean>} true when a note was added
 */
export async function addAttributionNote(contactId, raw, formName) {
  if (!contactId) return false
  const body = attributionNote(cleanAttribution(raw), formName)
  if (!body) return false
  try {
    await addContactNote(contactId, body)
    return true
  } catch (error) {
    console.error(`${formName}: GHL attribution note failed:`, errorSummary(error))
    return false
  }
}
