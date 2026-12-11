import SharedNavbar from '@/components/SharedNavbar'
import SharedFooter from '@/components/SharedFooter'
import { auditPage as copy } from '@/lib/siteCopy'
import { planFromQuery } from '@/lib/auditForm'
import AuditForm from './AuditForm'
import styles from './audit.module.css'

// V11 free audit page (prototype audit.html). The form posts to app/api/audit/route.js (HighLevel).
export const metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  alternates: { canonical: copy.meta.canonical },
  openGraph: {
    title: copy.meta.title,
    description: copy.meta.description,
    url: copy.meta.canonical,
    // A page-level openGraph replaces the layout's, so repeat the image (resolves via metadataBase).
    images: [{ url: '/images/logo-hq.png', width: 1620, height: 1620, alt: 'Yo Marketing Logo' }],
  },
  // Preview branch: keep out of search until V11 goes live.
  robots: { index: false, follow: false },
}

export default async function AuditPage({ searchParams }) {
  const params = await searchParams
  const one = (value) => (Array.isArray(value) ? value[0] : value)
  // ?plan=essentials|growth|dominate preselects the plan; unknown values are ignored.
  const initialPlan = planFromQuery(one(params?.plan))
  // Set by the API's redirect when the form was sent without JavaScript.
  const sent = one(params?.sent)
  const initialStatus = sent === '1' ? 'success' : sent === '0' ? 'error' : 'idle'

  return (
    <div className={styles.page}>
      <SharedNavbar />
      <main className={styles.main}>
        <div className={styles.wrap}>
          <div className={styles.intro}>
            <p className={styles.kicker}>{copy.kicker}</p>
            <h1 className={styles.heading}>
              {copy.heading.before}
              <br />
              <span className={styles.accent}>{copy.heading.accent}</span>
            </h1>
            <p className={styles.introCopy}>{copy.intro}</p>
            {copy.value && <p className={styles.value}>{copy.value}</p>}
            <ul className={styles.perks}>
              {copy.perks.map((perk) => (
                <li key={perk.title} className={styles.perk}>
                  <span className={styles.check} aria-hidden="true">
                    ✓
                  </span>
                  <div>
                    <strong>{perk.title}</strong>
                    {perk.copy}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <section className={styles.formCard} aria-labelledby="audit-form-heading">
            <h2 id="audit-form-heading" className={styles.formHeading}>
              {copy.formHeading}
            </h2>
            <AuditForm initialPlan={initialPlan} initialStatus={initialStatus} />
          </section>
        </div>
      </main>
      <SharedFooter />
    </div>
  )
}
