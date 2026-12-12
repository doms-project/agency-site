'use client'

import { useRef, useState } from 'react'
import { auditPage as copy } from '@/lib/siteCopy'
import { attributionPayload } from '@/lib/attribution'
import {
  FIELD_ORDER,
  HONEYPOT_FIELD,
  budgetOptions,
  goalOptions,
  leadsOptions,
  planOptions,
  revenueOptions,
  sourceOptions,
  timelineOptions,
  validateAudit,
} from '@/lib/auditForm'
import styles from './audit.module.css'

// One id per page view: the API uses it to ignore duplicate sends of the same request.
const newSubmissionId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

const TEXT_FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', placeholder: 'John Doe', autoComplete: 'name', required: true },
  { name: 'email', label: 'Business email', type: 'email', placeholder: 'john@company.com', autoComplete: 'email', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', placeholder: '(330) 555-0199', autoComplete: 'tel', required: true },
  { name: 'business', label: 'Business name', type: 'text', placeholder: 'Company LLC', autoComplete: 'organization', required: true },
  { name: 'website', label: 'Current website', type: 'url', placeholder: 'https://example.com', autoComplete: 'url' },
  { name: 'industry', label: 'Industry / service', type: 'text', placeholder: 'Roofing, construction, real estate…', required: true },
]

const SELECT_FIELDS = [
  { name: 'revenue', label: 'Average monthly revenue', options: revenueOptions, required: true },
  { name: 'leads', label: 'Leads per month', options: leadsOptions, required: true },
  { name: 'source', label: 'Main lead source', options: sourceOptions, required: true },
  { name: 'budget', label: 'Monthly marketing budget', options: budgetOptions, required: true },
  { name: 'goal', label: 'Main growth goal', options: goalOptions, required: true },
  { name: 'timeline', label: 'When would you like to start?', options: timelineOptions, required: true },
  { name: 'plan', label: 'Interested in a package?', options: planOptions },
]

function FieldLabel({ htmlFor, label, required }) {
  return (
    <label htmlFor={htmlFor} className={styles.label}>
      {label}{' '}
      {required ? (
        <b aria-hidden="true">*</b>
      ) : (
        <small>(optional)</small>
      )}
    </label>
  )
}

export default function AuditForm({ initialPlan = '', initialStatus = 'idle' }) {
  const formRef = useRef(null)
  const statusRef = useRef(null)
  const successRef = useRef(null)
  const sendingRef = useRef(false)
  const submissionId = useRef(null)
  const [errors, setErrors] = useState({})
  // idle | sending | success | invalid | error | rateLimited
  const [status, setStatus] = useState(initialStatus)

  const fieldProps = (name) => ({
    id: `audit-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `audit-${name}-error` : undefined,
    onChange: () => errors[name] && setErrors(({ [name]: _cleared, ...rest }) => rest),
  })
  const fieldError = (name) =>
    errors[name] ? (
      <p id={`audit-${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    ) : null

  const focusFirstError = (fieldErrors) => {
    const first = FIELD_ORDER.find((name) => fieldErrors[name])
    if (first) formRef.current?.elements.namedItem(first)?.focus()
  }

  const send = async () => {
    if (sendingRef.current) return // a second click while sending does nothing
    const form = formRef.current
    const values = Object.fromEntries(new FormData(form))
    values.contact_permission = form.elements.namedItem('contact_permission').checked

    const { errors: fieldErrors } = validateAudit(values)
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors)
      setStatus('invalid')
      focusFirstError(fieldErrors)
      return
    }

    setErrors({})
    setStatus('sending')
    sendingRef.current = true
    submissionId.current ||= newSubmissionId()
    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          submissionId: submissionId.current,
          // Attribution: the page URL (only plan/UTM parameters are kept server-side) and referrer.
          landingUrl: window.location.href,
          referrer: document.referrer,
          // First page of the visit (sessionStorage); used when this /audit URL has no UTMs.
          attribution: attributionPayload(),
        }),
      })
      const result = await response.json().catch(() => ({}))
      if (response.ok && result.ok) {
        setStatus('success')
        requestAnimationFrame(() => successRef.current?.focus())
        return
      }
      if (response.status === 400 && result.fieldErrors) {
        setErrors(result.fieldErrors)
        setStatus('invalid')
        focusFirstError(result.fieldErrors)
        return
      }
      setStatus(response.status === 429 ? 'rateLimited' : 'error')
    } catch {
      setStatus('error')
    } finally {
      sendingRef.current = false
    }
    requestAnimationFrame(() => statusRef.current?.focus())
  }

  const onSubmit = (event) => {
    event.preventDefault()
    send()
  }

  if (status === 'success') {
    return (
      <div ref={successRef} className={styles.success} role="status" tabIndex={-1}>
        <p className={styles.successHeading}>{copy.success.heading}</p>
        <p>{copy.success.copy}</p>
      </div>
    )
  }

  const sending = status === 'sending'
  const message =
    status === 'invalid'
      ? copy.errors.summary
      : status === 'error'
        ? copy.errors.failed
        : status === 'rateLimited'
          ? copy.errors.rateLimited
          : ''

  return (
    <>
      <p className={styles.sub}>
        {copy.formIntro} {copy.guaranteeNote && `${copy.guaranteeNote} `}
        {copy.requiredNote}
      </p>
      {/* method/action keep a send without JavaScript off the URL; JS sends JSON instead. */}
      <form ref={formRef} method="post" action="/api/audit" noValidate onSubmit={onSubmit} aria-busy={sending}>
        <h3 className={styles.formSection}>
          <span aria-hidden="true">01</span> {copy.sections.business}
        </h3>
        <div className={styles.grid}>
          {TEXT_FIELDS.map((field) => (
            <div key={field.name} className={styles.field}>
              <FieldLabel htmlFor={`audit-${field.name}`} label={field.label} required={field.required} />
              <input
                {...fieldProps(field.name)}
                type={field.type}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                required={field.required}
                className={styles.control}
              />
              {fieldError(field.name)}
            </div>
          ))}
        </div>

        <h3 className={styles.formSection}>
          <span aria-hidden="true">02</span> {copy.sections.goals}
        </h3>
        <div className={styles.grid}>
          {SELECT_FIELDS.map((field) => (
            <div key={field.name} className={styles.field}>
              <FieldLabel htmlFor={`audit-${field.name}`} label={field.label} required={field.required} />
              <select
                {...fieldProps(field.name)}
                required={field.required}
                defaultValue={field.name === 'plan' ? initialPlan : ''}
                className={styles.control}
              >
                <option value="">Select an option</option>
                {field.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              {fieldError(field.name)}
            </div>
          ))}
          <div className={`${styles.field} ${styles.wide}`}>
            <FieldLabel htmlFor="audit-notes" label="Additional notes" />
            <textarea
              {...fieldProps('notes')}
              placeholder="Tell us what is working, what is not, and what you want to achieve."
              className={styles.control}
            />
            {fieldError('notes')}
          </div>
        </div>

        {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped server-side. */}
        <div className={styles.honeypot} aria-hidden="true">
          <label>
            Leave this field empty
            <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        <div className={styles.consentWrap}>
          <div className={styles.consent}>
            <input
              {...fieldProps('contact_permission')}
              type="checkbox"
              required
            />
            <label htmlFor="audit-contact_permission">
              {copy.consent.before} <a href={copy.consent.link.href}>{copy.consent.link.label}</a>
              {copy.consent.after}
            </label>
          </div>
          {fieldError('contact_permission')}
        </div>

        <button className={styles.submit} type="submit" disabled={sending}>
          {sending ? (
            copy.sending
          ) : (
            <span>
              {copy.submit}
              <span aria-hidden="true"> →</span>
            </span>
          )}
        </button>

        <div
          ref={statusRef}
          className={`${styles.status} ${status === 'error' || status === 'rateLimited' || status === 'invalid' ? styles.statusError : ''}`}
          role="alert"
          tabIndex={-1}
          hidden={!message}
        >
          {message}
          {status === 'error' && (
            <button type="button" className={styles.retry} onClick={send}>
              {copy.errors.retry}
            </button>
          )}
        </div>
      </form>
    </>
  )
}
