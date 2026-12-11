'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { partnerLogos } from '@/sections/partnerSectionHtml'
import styles from './PartnerLogos.module.css'

// V11 "Our Trusted Partners" row: one line of logos, no boxes, edge fade, CSS marquee.
// Pauses when offscreen, on hover, on keyboard focus, and never moves with reduced motion.
// The root keeps the `partner-carousel` class so page-level effects keep skipping it.
export default function PartnerLogos() {
  const viewportRef = useRef(null)
  const [offscreen, setOffscreen] = useState(false)

  useEffect(() => {
    const el = viewportRef.current
    if (!el || !('IntersectionObserver' in window)) return
    // Use the latest entry: a quick scroll out and back can batch several into one callback.
    const observer = new IntersectionObserver((entries) => setOffscreen(!entries[entries.length - 1].isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className={`partner-carousel ${styles.section}`} aria-labelledby="partners-heading">
      <div className={styles.heading}>
        <span aria-hidden="true" />
        <h2 id="partners-heading">Our Trusted Partners</h2>
        <span aria-hidden="true" />
      </div>

      {/* Focusable so keyboard users can pause the scroll (focus pauses it). */}
      <div
        ref={viewportRef}
        className={`${styles.marqueeViewport} ${offscreen ? styles.marqueePaused : ''}`}
        tabIndex={0}
        role="region"
        aria-label="Partner logos"
      >
        <ul className={styles.marqueeTrack}>
          {[0, 1].map((copy) =>
            partnerLogos.map((logo) => (
              // Second copy only makes the loop seamless; hidden from assistive tech.
              <li key={`${copy}-${logo.src}`} className={styles.item} aria-hidden={copy === 1 ? true : undefined}>
                <Image
                  src={logo.src}
                  alt={copy === 0 ? logo.alt : ''}
                  width={logo.width}
                  height={logo.height}
                  sizes="170px"
                  unoptimized={logo.unoptimized}
                  draggable={false}
                  className={`${styles.logo} ${logo.invert ? styles.invert : ''}`}
                  style={{ '--h': `${logo.displayHeight}px` }}
                />
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  )
}
