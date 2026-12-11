import Link from 'next/link'
import SharedNavbar from '@/components/SharedNavbar'
import SharedFooter from '@/components/SharedFooter'
import { pricing } from '@/lib/siteCopy'
import { plans, formatPrice } from '@/lib/plans'
import styles from './pricing.module.css'

// V11 pricing page (prototype pricing.html). No checkout: plan buttons go to the free audit.
export const metadata = {
  title: pricing.meta.title,
  description: pricing.meta.description,
  alternates: { canonical: pricing.meta.canonical },
  openGraph: {
    title: pricing.meta.title,
    description: pricing.meta.description,
    url: pricing.meta.canonical,
    // A page-level openGraph replaces the layout's, so repeat the image (resolves via metadataBase).
    images: [{ url: '/images/logo-hq.png', width: 1620, height: 1620, alt: 'Yo Marketing Logo' }],
  },
  // Preview branch: keep out of search until V11 goes live.
  robots: { index: false, follow: false },
}

export default function PricingPage() {
  return (
    <div className={styles.page}>
      <SharedNavbar />
      <main className={styles.main}>
        <div className={styles.inner}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>{pricing.eyebrow}</p>
            <h1 className={styles.heading}>
              {pricing.heading.before}
              <br />
              <span className={styles.accent}>{pricing.heading.accent}</span>
            </h1>
            <p className={styles.lead}>{pricing.intro}</p>
          </div>

          <section aria-label={pricing.plansLabel}>
            <ul className={styles.plans}>
              {plans.map((plan) => (
                <li key={plan.key} className={styles.planItem}>
                  <article
                    className={`${styles.plan} ${plan.featured ? styles.featured : ''} ${styles[plan.key] || ''}`}
                    aria-labelledby={`plan-${plan.key}`}
                  >
                    <h2 id={`plan-${plan.key}`} className={styles.planName}>
                      {plan.name}
                    </h2>
                    <p className={styles.price}>
                      {formatPrice(plan.monthly)}
                      <small aria-hidden="true"> {pricing.perMonth.visual}</small>
                      <span className="sr-only"> {pricing.perMonth.spoken}</span>
                    </p>
                    <p className={styles.tagline}>{plan.tagline}</p>
                    <ul className={styles.features}>
                      {plan.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <Link href={plan.cta.href} className={styles.button}>
                      {/* One inline run, so a wrapped label takes the arrow with it (as in the prototype). */}
                      <span>
                        {plan.cta.label}
                        <span className="sr-only"> with the {plan.name} plan</span>
                        <span aria-hidden="true"> →</span>
                      </span>
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          </section>

          {pricing.onboardingNote && <p className={styles.onboarding}>{pricing.onboardingNote}</p>}
          <p className={styles.fine}>{pricing.fine}</p>

          <section className={styles.audit} aria-labelledby="pricing-audit-heading">
            <h2 id="pricing-audit-heading" className={styles.auditHeading}>
              {pricing.audit.heading}
            </h2>
            <p className={styles.auditCopy}>{pricing.audit.copy}</p>
            <Link href={pricing.audit.cta.href} className={`${styles.button} ${styles.solid}`}>
              <span>
                {pricing.audit.cta.label} <span aria-hidden="true">→</span>
              </span>
            </Link>
          </section>
        </div>
      </main>
      <SharedFooter />
    </div>
  )
}
