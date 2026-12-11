import Link from 'next/link'
import { bottomCta } from '@/lib/siteCopy'
import styles from './BottomCta.module.css'

// V11 bottom CTA ("yo-end"): heading, one line, main button to /seo, secondary link, audit text link.
export default function BottomCta() {
  return (
    <section className={styles.section} aria-labelledby="bottom-cta-heading">
      <h2 id="bottom-cta-heading" className={styles.heading}>
        {bottomCta.heading}
      </h2>
      {bottomCta.copy && <p className={styles.copy}>{bottomCta.copy}</p>}
      <div className={styles.actions}>
        <Link href={bottomCta.primary.href} className={styles.primary}>
          {bottomCta.primary.label} <span aria-hidden="true">→</span>
        </Link>
        <Link href={bottomCta.secondary.href} className={styles.link}>
          {bottomCta.secondary.label} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <Link href={bottomCta.auditLink.href} className={styles.audit}>
        {bottomCta.auditLink.label}
      </Link>
    </section>
  )
}
