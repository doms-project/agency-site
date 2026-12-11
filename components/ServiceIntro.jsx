'use client'

import { useEffect, useRef, useState } from 'react'
import { serviceIntro, stats } from '@/lib/siteCopy'
import styles from './ServiceIntro.module.css'

const TYPE_MS = 42 // per character (V11 timing)
const SENTENCE_PAUSE_MS = 850
const COUNT_MS = 4800 // V11 count-up duration

// V11 second section: service intro, example notifications and the results strip.
// Every animation runs once and only when scrolled into view. The server HTML already holds
// the final text and numbers, so no-JS and reduced-motion visitors see the finished section,
// and animated parts reserve their final size so nothing around them moves.
export default function ServiceIntro() {
  const reducedMotion = useReducedMotion()
  const introRef = useRef(null)
  const copyRef = useRef(null)
  const statsRef = useRef(null)
  const introInView = useInViewOnce(introRef, 0.25)
  const copyInView = useInViewOnce(copyRef, 0.25)
  const statsInView = useInViewOnce(statsRef, 0.3)
  const animate = reducedMotion === false

  const sentences = serviceIntro.copy.filter(Boolean)
  const counts = useCountUpOnce(stats.items, animate && statsInView)

  const fullText = sentences.join(' ')
  const typedChars = typingSchedule(sentences)

  return (
    <section
      id="service-intro"
      aria-labelledby="service-intro-heading"
      className={`${styles.section} ${animate && introInView ? styles.inView : ''}`}
    >
      <div className={styles.inner}>
        <div ref={introRef} className={styles.intro}>
          <div className={styles.noticeLayer} aria-hidden="true">
            {serviceIntro.exampleNotifications.map((note, i) => (
              <div key={note.title} className={`${styles.note} ${styles[`n${i + 1}`]} ${i % 2 ? styles.right : styles.left}`}>
                <span className={styles.noteIcon}>
                  <NoticeIcon name={note.icon} />
                </span>
                <div>
                  <b>{note.title}</b>
                  <small>{note.detail}</small>
                </div>
                <i />
              </div>
            ))}
            <span className={styles.noteCaption}>{serviceIntro.exampleNotificationsCaption}</span>
          </div>

          <p className={styles.kicker}>{serviceIntro.kicker}</p>
          <h2 id="service-intro-heading" className={styles.heading}>
            {serviceIntro.headingLine1}
            <br />
            <span className={styles.glow}>{serviceIntro.headingLine2}</span>
          </h2>

          {fullText && (
            <p ref={copyRef} className={`${styles.copy} ${animate && copyInView ? styles.typing : ''}`}>
              <span className="sr-only">{fullText}</span>
              {/* Static per-character spans, revealed by CSS opacity delays: the text never changes,
                  so typing can't move or rewrap anything. Visible as-is without JS or with reduced motion. */}
              <span aria-hidden="true">
                {typedChars.map(({ ch, delay }, i) => (
                  <span key={i} className={styles.ch} style={{ animationDelay: `${delay}ms` }}>
                    {ch}
                  </span>
                ))}
              </span>
            </p>
          )}
        </div>

        <section ref={statsRef} aria-labelledby="results-kicker" className={styles.stats}>
          <p id="results-kicker" className={styles.statsKicker}>
            {stats.kicker}
          </p>
          <div className={styles.statsGrid}>
            {stats.items.map((item, i) => {
              const finalText = formatStat(item.value, item.suffix)
              return (
                <div key={item.label} className={styles.stat}>
                  <StatIcon name={item.icon} />
                  <div>
                    <strong className={styles.statValue}>
                      <span className="sr-only">{finalText}</span>
                      {/* Hidden final value reserves the width while the visible one counts up. */}
                      <span className={styles.statGhost} aria-hidden="true">
                        {finalText}
                      </span>
                      <span className={styles.statLive} aria-hidden="true">
                        {counts ? formatStat(counts[i], item.suffix) : finalText}
                      </span>
                    </strong>
                    <small className={styles.statLabel}>{item.label}</small>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </section>
  )
}

function formatStat(value, suffix = '') {
  return `${Math.round(value).toLocaleString('en-US')}${suffix}`
}

// null until known (server render and first client render), then true/false.
function useReducedMotion() {
  const [reduced, setReduced] = useState(null)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

// Becomes true the first time the element is in view, then stays true.
// Without IntersectionObserver it stays false, so nothing animates.
function useInViewOnce(ref, threshold) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, threshold, seen])
  return seen
}

// Reveal time for each character: TYPE_MS apart, SENTENCE_PAUSE_MS between sentences (V11 timing).
function typingSchedule(sentences) {
  const out = []
  let t = 0
  sentences.forEach((sentence, s) => {
    if (s > 0) {
      out.push({ ch: ' ', delay: t })
      t += SENTENCE_PAUSE_MS
    }
    for (const ch of sentence) {
      out.push({ ch, delay: t })
      t += TYPE_MS
    }
  })
  return out
}

// Counts every stat from 0 to its value once (ease-out). Returns null when idle so final values render.
function useCountUpOnce(items, start) {
  const [values, setValues] = useState(null)
  const done = useRef(false)
  const targets = items.map((i) => i.value).join(',')

  useEffect(() => {
    if (!start || done.current) return
    const goal = targets.split(',').map(Number)
    let frame
    const t0 = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / COUNT_MS)
      const ease = 1 - Math.pow(1 - t, 2)
      if (t < 1) {
        setValues(goal.map((v) => v * ease))
        frame = requestAnimationFrame(tick)
      } else {
        done.current = true
        setValues(null)
      }
    }
    setValues(goal.map(() => 0))
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      setValues(null)
    }
  }, [start, targets])

  return values
}

// Neutral icons only (no third-party logos).
function NoticeIcon({ name }) {
  if (name === 'spark') return <span>✦</span>
  if (name === 'phone') return <span>☎</span>
  if (name === 'check') return <span>✓</span>
  if (name === 'search') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5L21 21" />
      </svg>
    )
  }
  return null
}

function StatIcon({ name }) {
  const props = {
    className: styles.statIcon,
    fill: 'none',
    stroke: 'currentColor',
    viewBox: '0 0 24 24',
    strokeWidth: 2,
    'aria-hidden': true,
  }
  if (name === 'building') {
    return (
      <svg {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    )
  }
  if (name === 'phone') {
    return (
      <svg {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    )
  }
  if (name === 'users') {
    return (
      <svg {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  }
  return null
}
