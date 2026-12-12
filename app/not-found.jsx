import Link from 'next/link'
import SharedNavbar from '@/components/SharedNavbar'
import SharedFooter from '@/components/SharedFooter'
import { notFoundPage } from '@/lib/siteCopy'
import styles from './not-found.module.css'

// V11 404 page, served with a 404 status. robots replaces the layout's "index, follow", and
// canonical: null drops the layout's per-route canonical (which would point at /_not-found).
export const metadata = {
  title: notFoundPage.meta.title,
  description: notFoundPage.meta.description,
  robots: { index: false },
  alternates: { canonical: null },
}

export default function NotFound() {
  return (
    <div className={styles.page}>
      <SharedNavbar />
      <main className={styles.main}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>{notFoundPage.eyebrow}</p>
          <h1 className={styles.heading}>{notFoundPage.heading}</h1>
          <p className={styles.lead}>{notFoundPage.copy}</p>
          <nav aria-label={notFoundPage.linksLabel}>
            <ul className={styles.links}>
              {notFoundPage.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`${styles.button} ${link.primary ? styles.solid : ''}`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <SharedFooter />
    </div>
  )
}
