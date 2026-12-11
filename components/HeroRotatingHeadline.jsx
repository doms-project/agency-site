'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './HeroRotatingHeadline.module.css'

const SLIDE_MS = 340 // matches the CSS animation duration
const HOLD_MS = 1150 // pause on each word (V11 prototype timing)

// "MORE <word>." with the V11 slide transition.
// - Height is fixed by CSS, so rotating never shifts the layout.
// - The first word is server-rendered, so text is readable before JS runs.
// - prefers-reduced-motion: a single static word.
// - Stops while off-screen or in a background tab. A Pause/Play toggle (visually hidden until
//   keyboard focus, like V11) stops it on demand.
export default function HeroRotatingHeadline({ prefix, words, label }) {
  const [index, setIndex] = useState(0)
  const [previous, setPrevious] = useState(null)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [widths, setWidths] = useState(null)
  const headingRef = useRef(null)
  const measureRef = useRef(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const el = headingRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  // Measure each word so the width can animate between them (re-measure on resize and font load).
  useEffect(() => {
    const measure = () => {
      const nodes = measureRef.current?.children
      if (nodes) setWidths(Array.from(nodes, (n) => n.getBoundingClientRect().width))
    }
    measure()
    document.fonts?.ready.then(measure).catch(() => {})
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [words])

  const running = !paused && !reducedMotion && onScreen && pageVisible && widths !== null

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      setPrevious(index)
      setIndex((index + 1) % words.length)
    }, SLIDE_MS + HOLD_MS)
    return () => clearTimeout(timer)
  }, [running, index, words.length])

  useEffect(() => {
    if (previous === null) return
    const timer = setTimeout(() => setPrevious(null), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [previous])

  const shownIndex = reducedMotion ? 0 : index
  const animating = previous !== null && !reducedMotion

  return (
    <div className={styles.wrap}>
      <h1 ref={headingRef} className={styles.headline}>
        <span className="sr-only">{label}</span>
        <span className={styles.track} aria-hidden="true">
          <span>{prefix}</span>
          <span
            className={styles.word}
            style={widths && !reducedMotion ? { width: `${widths[shownIndex]}px` } : undefined}
          >
            {animating && (
              <span key={`out-${previous}`} className={styles.previous}>
                {words[previous]}.
              </span>
            )}
            <span key={`in-${shownIndex}`} className={`${styles.current} ${animating ? styles.entering : ''}`}>
              {words[shownIndex]}.
            </span>
          </span>
          <span ref={measureRef} className={styles.measure}>
            {words.map((w) => (
              <span key={w}>{w}.</span>
            ))}
          </span>
        </span>
      </h1>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Play headline animation' : 'Pause headline animation'}
        aria-pressed={paused}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" />}
        </svg>
        {paused ? 'Play' : 'Pause'}
      </button>
    </div>
  )
}
