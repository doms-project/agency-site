'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { crush } from '@/lib/siteCopy'
import { CRUSH_ART, PIECE_CLIPS, FINAL_LOWER_CLIP, FINAL_FULL_CLIP } from './crushArt'
import styles from './CrushSection.module.css'

// V11 "Crush your competition" (prototype crush.html) rebuilt without the iframe.
// - The layout is server-rendered with fixed proportions, so nothing shifts when the animation runs.
// - The artwork and the animation code (crushPlayer.js) load only when the section is near the viewport.
// - It plays once when the headline is in view, then holds its final frame.
// - Reduced motion (or no JS): the final frame only.
// mode: 'static' (SSR / reduced motion) → 'armed' (waiting) → 'playing' → 'done'
export default function CrushSection() {
  const [mode, setMode] = useState('static')
  const [near, setNear] = useState(false)
  const rootRef = useRef(null)
  const headlineRef = useRef(null)
  const fxRef = useRef(null)
  const badgeRef = useRef(null)
  const actionRef = useRef(null)
  const piecesRef = useRef([])
  const playerRef = useRef(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window) || !Element.prototype.animate) return
    setMode('armed')
  }, [])

  // Near the viewport: render the slices (which fetches the artwork) and fetch the player.
  useEffect(() => {
    if (mode !== 'armed' || near) return
    const el = rootRef.current
    // While lazy sections above still show their shorter skeletons, the page is briefly shorter, so
    // at load (scrollY 0) only count it as near if it is actually on screen.
    const isNear = (e) => e.isIntersecting && (window.scrollY > 0 || e.boundingClientRect.top < window.innerHeight)
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some(isNear)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '1000px 0px' }
    )
    io.observe(el)
    // Re-check once the visitor scrolls (the observer only reports changes).
    const recheck = () => {
      io.unobserve(el)
      io.observe(el)
    }
    window.addEventListener('scroll', recheck, { passive: true, once: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', recheck)
    }
  }, [mode, near])

  // Once loaded, play when at least half the headline is on screen.
  useEffect(() => {
    if (mode !== 'armed' || !near) return
    let cancelled = false
    let visible = false
    let ready = null
    let io = null

    const tryPlay = () => {
      if (cancelled || !visible || !ready) return
      io.disconnect()
      setMode('playing')
      const player = ready.playCrush({
        headline: headlineRef.current,
        pieces: piecesRef.current,
        fx: fxRef.current,
        badge: badgeRef.current,
        action: actionRef.current,
      })
      playerRef.current = player
      // Not `cancelled`: this effect is cleaned up as soon as mode becomes 'playing'.
      player.finished.then(() => {
        if (mountedRef.current) setMode('done')
      })
    }

    io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting
        tryPlay()
      },
      { threshold: 0.5 }
    )
    io.observe(headlineRef.current)

    const art = new Image()
    art.src = CRUSH_ART.src
    Promise.all([import('./crushPlayer'), art.decode().catch(() => {})]).then(([mod]) => {
      ready = mod
      tryPlay()
    })

    return () => {
      cancelled = true
      io.disconnect()
    }
  }, [mode, near])

  // After the final frame is committed by CSS, drop the animation fills and temporary elements.
  useEffect(() => {
    if (mode === 'done') playerRef.current?.cleanup()
  }, [mode])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      playerRef.current?.cleanup()
    }
  }, [])

  const animated = mode !== 'static'
  const className = [styles.section, animated && styles.animated, mode === 'playing' && styles.playing, mode === 'done' && styles.done]
    .filter(Boolean)
    .join(' ')

  return (
    <section ref={rootRef} id="crush" className={className} aria-label={crush.label}>
      <div className={styles.composition}>
        <div ref={headlineRef} className={styles.headline} role="img" aria-label={crush.label}>
          {/* Final frame for SSR / reduced motion. eslint: plain img keeps it lazy and hidden while armed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.staticHead}
            src={CRUSH_ART.src}
            width={CRUSH_ART.width}
            height={CRUSH_ART.height}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ clipPath: FINAL_FULL_CLIP }}
          />
          {animated && near && (
            <div className={styles.pieces} aria-hidden="true">
              {PIECE_CLIPS.map((clip, i) => (
                <div
                  key={clip}
                  ref={(el) => {
                    piecesRef.current[i] = el
                  }}
                  className={styles.piece}
                  style={{
                    backgroundImage: `url('${CRUSH_ART.src}')`,
                    clipPath: mode === 'done' && i === 6 ? FINAL_LOWER_CLIP : clip,
                  }}
                />
              ))}
            </div>
          )}
          <div ref={fxRef} className={styles.fx} aria-hidden="true" />
        </div>

        <div ref={badgeRef} className={styles.badge}>
          <div className={styles.badgeInner}>
            {/* Neutral search-and-rank mark in brand blue and gold (no third-party logo). */}
            <svg viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <circle cx="20" cy="20" r="14" stroke="#7BB9E8" strokeWidth="4" />
              <path d="M30.5 30.5 43 43" stroke="#7BB9E8" strokeWidth="5" />
              <path d="m12.5 25 5-5 4 3.5 6.5-7" stroke="#E7C36D" strokeWidth="3.2" />
              <path d="M23.5 16.5H28V21" stroke="#E7C36D" strokeWidth="3.2" />
            </svg>
            <span className={styles.separator} aria-hidden="true" />
            <span>
              {crush.badge.before} <span className={styles.plus}>{crush.badge.plus}</span> {crush.badge.after}
            </span>
          </div>
        </div>

        <div ref={actionRef} className={styles.action}>
          <p className={styles.callout}>
            {crush.callout.before}
            <strong>{crush.callout.strong}</strong>
          </p>
          <Link href={crush.cta.href} className={styles.cta}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="m6 5 3 16 4-6 7-2L6 5Z M3 3l1 2 M9 2l-1 2 M2 9l2-1" />
            </svg>
            {crush.cta.label} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

    </section>
  )
}
