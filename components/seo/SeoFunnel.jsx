'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { motionAllowed, releaseCountZero } from '@/components/motion/countFromZero'
import { useOnScreen, usePageVisible, useReducedMotion } from '@/components/motion/useMotion'
import { exampleFeed, funnelStages, funnelTotals } from './demoData'
import styles from './SeoFunnel.module.css'

// Lead funnel demo (prototype seo.html). Server-rendered in its final state, so it reads correctly
// with no animation. Stages reveal as they scroll into view (CSS scroll timeline, IntersectionObserver
// fallback). Counters, particles and the example feed play once, the first time the funnel comes on
// screen, then rest on the final state (Replay plays them again); reduced motion keeps the final state. A Pause toggle is visually hidden until
// keyboard focus (like the hero). Counters write text directly, so a frame never re-renders React.
// With motion allowed the counters start at zero from first paint (see countFromZero.js), never
// flashing their final value; with reduced motion or no JS they show the final value.

const ICONS = {
  search: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 6 6" />
    </>
  ),
  cursor: <path d="m4 3 16 11-8 1-3 7z" />,
  person: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
    </>
  ),
  phone: <path d="M5 3h4l2 5-3 2c2 4 4 6 8 8l2-3 5 2v4c-11 3-23-9-18-18z" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 2v6m10-6v6M3 10h18m-13 5 3 3 5-5" />
    </>
  ),
  check: <path d="m3 12 6 6L21 5" />,
}

// Falling particles. Animated with the Web Animations API using literal values (not CSS variables)
// so the compositor runs them instead of restyling 28 elements on the main thread every frame.
const PARTICLES = Array.from({ length: 28 }, (_, i) => ({ x: (i % 14 - 6.5) * 16, delay: i * 140 }))
const fallKeyframes = (x) => [
  { transform: `translate(${x}px, 0) scaleY(0.4)`, opacity: 0 },
  { opacity: 0.95, offset: 0.07 },
  { opacity: 0.8, offset: 0.75 },
  { transform: `translate(${x * 0.16}px, 510px) scaleY(1.25)`, opacity: 0 },
]

// Counting text sits on top of an invisible copy of its final value, so it never changes size.
// data-zero is the start value CSS shows before the app mounts (motion allowed only).
function Counter({ className, final, zero, innerRef, hidden }) {
  return (
    <span className={`${styles.counter} ${className || ''}`} data-zero={zero} aria-hidden={hidden || undefined}>
      <span className={styles.counterSizer} aria-hidden="true">
        {final}
      </span>
      <span ref={innerRef}>{final}</span>
    </span>
  )
}
const RING = 245
const fmt = (n) => Math.round(n).toLocaleString('en-US')
const money = (n) => `$${fmt(n)}`
const ease = (t) => 1 - Math.pow(1 - t, 3)
const ALL_FEED = exampleFeed.map((_, i) => i)

export default function SeoFunnel({ copy }) {
  const uid = `f${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const rootRef = useRef(null)
  const numberRefs = useRef([])
  const particleRefs = useRef([])
  const stageRefs = useRef([])
  const refs = { searches: useRef(null), rate: useRef(null), rateCenter: useRef(null), pipeline: useRef(null), ring: useRef(null), money: useRef(null) }
  const tokenRef = useRef(0)
  const playedRef = useRef(false)
  const timersRef = useRef([])

  // Initial render is the final state, so everything reads correctly before (or without) animation.
  const [feedOn, setFeedOn] = useState(ALL_FEED)
  const [bars, setBars] = useState(funnelTotals.bars)
  const [revealFallback, setRevealFallback] = useState(false)
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)

  const reduced = useReducedMotion()
  const onScreen = useOnScreen(rootRef)
  const pageVisible = usePageVisible()

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }
  const later = (fn, ms) => timersRef.current.push(setTimeout(fn, ms))

  const setText = (ref, text) => {
    if (ref.current) ref.current.textContent = text
  }
  const setRate = (value) => {
    setText(refs.rate, `${value.toFixed(1)}%`)
    setText(refs.rateCenter, `${Math.round(value)}%`)
    if (refs.ring.current) refs.ring.current.style.strokeDashoffset = String(RING - (RING * value) / 100)
  }
  // Counts up with easing. Text is written at most ~30 times a second (each write repaints the
  // glowing stage around it), and always lands exactly on the target.
  const count = (write, target, duration, token) => {
    const start = performance.now()
    let last = 0
    const tick = (now) => {
      if (token !== tokenRef.current) return
      // rAF time can be slightly earlier than `start`; clamp so a counter never shows a negative value.
      const raw = Math.min(1, Math.max(0, (now - start) / duration))
      if (raw === 1 || now - last >= 32) {
        last = now
        write(target * ease(raw))
      }
      if (raw < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  // End state: every number final, no motion.
  const finish = useCallback(() => {
    tokenRef.current++
    clearTimers()
    setRunning(false)
    setFeedOn(ALL_FEED)
    setBars(funnelTotals.bars)
    funnelStages.forEach((stage, i) => {
      if (numberRefs.current[i]) numberRefs.current[i].textContent = fmt(stage.value)
    })
    setText(refs.searches, fmt(funnelTotals.searches))
    setText(refs.pipeline, money(funnelTotals.pipeline))
    setText(refs.money, money(funnelTotals.revenue))
    setRate(funnelTotals.rate)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const play = useCallback(() => {
    const token = ++tokenRef.current
    clearTimers()
    funnelStages.forEach((_, i) => {
      if (numberRefs.current[i]) numberRefs.current[i].textContent = '0'
    })
    setFeedOn([])
    setBars(funnelTotals.bars.map(() => 18))
    setRunning(true)

    count((v) => setText(refs.searches, fmt(v)), funnelTotals.searches, 3000, token)
    count(setRate, funnelTotals.rate, 2500, token)
    count((v) => setText(refs.pipeline, money(v)), funnelTotals.pipeline, 3400, token)
    setText(refs.money, '$0')
    funnelTotals.bars.forEach((height, i) =>
      later(() => setBars((prev) => prev.map((h, j) => (j === i ? height : h))), i * 90 + 280)
    )

    funnelStages.forEach((stage, i) => {
      later(() => {
        setFeedOn((prev) => [...new Set([...prev, i % exampleFeed.length])])
        const el = numberRefs.current[i]
        count((v) => el && (el.textContent = fmt(v)), stage.value, 2600 - i * 140, token)
      }, i * 520 + 180)
    })
    later(() => count((v) => setText(refs.money, money(v)), funnelTotals.revenue, 3600, token), 2200)

    // Then highlight one example lead at a time, five times, and let the particles settle.
    for (let cycle = 0; cycle < 5; cycle++) later(() => setFeedOn([cycle % exampleFeed.length]), 4200 + cycle * 1800)
    later(() => {
      setRunning(false)
      setFeedOn(ALL_FEED)
    }, 4200 + 4 * 1800 + 1800)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Motion allowed: start every counter (and the ring) at zero as soon as the app mounts, before
  // paint, then drop the CSS placeholder. They count up when the funnel comes on screen.
  useLayoutEffect(() => {
    if (motionAllowed()) {
      funnelStages.forEach((_, i) => {
        if (numberRefs.current[i]) numberRefs.current[i].textContent = '0'
      })
      setText(refs.searches, '0')
      setText(refs.pipeline, '$0')
      setText(refs.money, '$0')
      setRate(0)
    }
    releaseCountZero()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Play once, the first time it is on screen; if it leaves (or the tab hides) before it ends, settle
  // on the final state. It does not replay on later visits; the Replay button plays it again.
  useEffect(() => {
    // motionAllowed() too: `reduced` is only known after the first effect pass.
    if (reduced || paused || !motionAllowed()) {
      finish()
      return
    }
    if (onScreen && pageVisible) {
      if (!playedRef.current) {
        playedRef.current = true
        play()
      }
    } else if (tokenRef.current > 0) finish() // leave it settled, not half-way

  }, [onScreen, pageVisible, reduced, paused, play, finish])

  useEffect(() => () => {
    tokenRef.current++
    clearTimers()
  }, [])

  // Stage reveal is scroll-linked in CSS (animation-timeline: view()). Where that is unsupported
  // (Safari, Firefox), an IntersectionObserver reveals each stage once as it enters the viewport.
  // Stages already in view are marked first, so nothing that is on screen ever hides.
  useEffect(() => {
    if (reduced || typeof window === 'undefined' || !('IntersectionObserver' in window)) return
    if (window.CSS?.supports?.('animation-timeline: view()')) return
    const stages = stageRefs.current.filter(Boolean)
    const revealed = styles.revealed
    stages.forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add(revealed)
    })
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add(revealed)
          observer.unobserve(entry.target)
        }),
      { rootMargin: '0px 0px -8% 0px' }
    )
    stages.forEach((el) => el.classList.contains(revealed) || observer.observe(el))
    setRevealFallback(true)
    return () => {
      observer.disconnect()
      stages.forEach((el) => el.classList.add(revealed))
      setRevealFallback(false)
    }
  }, [reduced])

  useEffect(() => {
    if (!running) return
    const animations = particleRefs.current
      .filter((el) => el && el.animate)
      .map((el, i) =>
        el.animate(fallKeyframes(PARTICLES[i].x), { duration: 3400, delay: PARTICLES[i].delay, iterations: Infinity, easing: 'linear' })
      )
    return () => animations.forEach((a) => a.cancel())
  }, [running])

  const replay = () => {
    setPaused(false)
    if (!reduced) play()
  }

  return (
    <div ref={rootRef} className={styles.demo} id="seo-funnel">
      <div className={styles.header}>
        <div className={styles.eyebrow}>{copy.eyebrow}</div>
        <h1 id="seo-funnel-heading">{copy.heading}</h1>
        <p>{copy.intro}</p>
      </div>

      <div className={styles.layout}>
        <aside className={`${styles.panel} ${styles.left}`} aria-label="Lead flow, example figures">
          <h2>Lead Flow</h2>
          <div className={styles.sub}>Illustrative real-time overview</div>

          <div className={styles.statCard}>
            <div className={styles.statTitle}>
              <span>Google Searches</span>
              <span className={styles.tag}>Example change</span>
            </div>
            <Counter className={styles.statValue} final={fmt(funnelTotals.searches)} zero="0" innerRef={refs.searches} />
            <div className={styles.statMeta}>
              <span>visibility this month</span>
              <span>vs previous period</span>
            </div>
            <svg aria-hidden="true" className={styles.miniChart} fill="none" viewBox="0 0 240 56">
              <path d="M4 42 C38 40,42 18,74 24 S116 54,142 34 S188 15,236 8" stroke="#57bcff" strokeLinecap="round" strokeWidth="3" />
              <path
                d="M4 42 C38 40,42 18,74 24 S116 54,142 34 S188 15,236 8"
                opacity=".18"
                stroke={`url(#${uid}-g1)`}
                strokeLinecap="round"
                strokeWidth="14"
              />
              <defs>
                <linearGradient id={`${uid}-g1`} x1="0" x2="240" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#58bdff" />
                  <stop offset="1" stopColor="#1f4aff" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statTitle}>
              <span>Conversion Rate</span>
              <span className={`${styles.tag} ${styles.tagBlue}`}>Example rate</span>
            </div>
            <div className={styles.ringWrap}>
              <div>
                <Counter className={styles.statValue} final={`${funnelTotals.rate.toFixed(1)}%`} zero="0.0%" innerRef={refs.rate} />
                <div className={styles.statMeta}>
                  <span>clicks to leads</span>
                  <span>last 30 days</span>
                </div>
              </div>
              <div className={styles.ring}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" fill="none" r="39" stroke="#17314a" strokeWidth="11" />
                  <circle
                    ref={refs.ring}
                    className={styles.ringValue}
                    style={{ '--zero-offset': RING }}
                    cx="50"
                    cy="50"
                    fill="none"
                    r="39"
                    stroke="#4eb5ff"
                    strokeDasharray={RING}
                    strokeDashoffset={RING - (RING * funnelTotals.rate) / 100}
                    strokeLinecap="round"
                    strokeWidth="11"
                  />
                </svg>
                <div className={styles.center} aria-hidden="true">
                  <Counter final={`${Math.round(funnelTotals.rate)}%`} zero="0%" innerRef={refs.rateCenter} hidden />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statTitle}>
              <span>Pipeline Value</span>
              <span className={styles.tag}>Example value</span>
            </div>
            <Counter className={styles.statValue} final={money(funnelTotals.pipeline)} zero="$0" innerRef={refs.pipeline} />
            <div className={styles.statMeta}>
              <span>modeled job revenue</span>
              <span>example scenario</span>
            </div>
            <div className={styles.barset} aria-hidden="true">
              {bars.map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </aside>

        <div className={styles.funnelWrap}>
          <div className={`${styles.funnel} ${revealFallback ? styles.revealFallback : ''}`}>
            {PARTICLES.map((p, i) => (
              <i
                key={i}
                ref={(el) => (particleRefs.current[i] = el)}
                className={styles.particle}
                style={{ transform: `translate(${p.x}px, 0)` }}
                aria-hidden="true"
              />
            ))}
            <div className={styles.beam} aria-hidden="true" />
            <ol className={styles.stages} aria-label="Example lead funnel">
              {funnelStages.map((stage, i) => (
                <li
                  key={stage.label}
                  ref={(el) => (stageRefs.current[i] = el)}
                  className={`${styles.stage} ${stage.jobs ? styles.jobs : ''}`}
                  style={{ '--w': stage.width }}
                >
                  <svg className={styles.shell} viewBox="0 0 400 98" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id={`${uid}-glow-${i}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#387db0" stopOpacity=".65" />
                        <stop offset=".14" stopColor="#102c49" />
                        <stop offset=".5" stopColor="#091321" />
                        <stop offset=".86" stopColor="#102c49" />
                        <stop offset="1" stopColor="#387db0" stopOpacity=".65" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M4 20 Q200 57 396 20 L364 79 Q200 110 36 79 Z"
                      fill={`url(#${uid}-glow-${i})`}
                      stroke={stage.jobs ? '#f2cf76' : '#76bdf5'}
                      strokeWidth="1.8"
                    />
                    <ellipse cx="200" cy="20" rx="196" ry="16" fill="#0a1626" stroke={stage.jobs ? '#f7dd96' : '#9ed9ff'} strokeWidth="2" />
                  </svg>
                  <div className={styles.content}>
                    <div className={styles.figure}>
                      <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {ICONS[stage.icon]}
                      </svg>
                      <Counter
                        className={styles.number}
                        final={fmt(stage.value)}
                        zero="0"
                        innerRef={(el) => (numberRefs.current[i] = el)}
                      />
                    </div>
                    <span className={styles.label}>{stage.label}</span>
                  </div>
                </li>
              ))}
            </ol>
            <div className={styles.glowFloor} aria-hidden="true" />
          </div>
          <div className={styles.revenue}>
            <small>Illustrative job revenue</small>
            <strong>
              <Counter final={money(funnelTotals.revenue)} zero="$0" innerRef={refs.money} />
            </strong>
            <span>{funnelTotals.revenueLine}</span>
          </div>
        </div>

        <div className={styles.rightStack}>
          <aside className={`${styles.panel} ${styles.right}`} aria-label="Recent leads, example feed">
            <h2>Recent Leads</h2>
            <div className={styles.sub}>Example feed · calls, forms &amp; appointments</div>
            <ul className={styles.feed}>
              {exampleFeed.map((item, i) => (
                <li key={item.name} className={`${styles.feedItem} ${feedOn.includes(i) ? styles.on : ''}`}>
                  <div className={styles.avatar} aria-hidden="true">
                    {item.avatar}
                  </div>
                  <div className={styles.feedMain}>
                    <b>{item.name}</b>
                    <small>{item.company}</small>
                  </div>
                  <div>
                    <small className={styles.feedTime}>{item.time}</small>
                    <div className={styles.feedStatus}>
                      <i aria-hidden="true" />
                      <span>{item.status}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={replay}>
          <span aria-hidden="true">↻ </span>Replay animation
        </button>
        <button
          type="button"
          className={styles.pauseToggle}
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
        >
          {paused ? 'Play funnel animation' : 'Pause funnel animation'}
        </button>
      </div>
      <div className={styles.note}>{copy.note}</div>
    </div>
  )
}
