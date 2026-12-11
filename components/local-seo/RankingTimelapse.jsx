'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motionAllowed, releaseCountZero } from '@/components/motion/countFromZero'
import { useOnScreen, usePageVisible, useReducedMotion } from '@/components/motion/useMotion'
import { leadPanels, legend } from './localSeoData'
import styles from './RankingTimelapse.module.css'

// 90-day Google Maps ranking simulation (prototype local-seo.html) on the offline Cleveland schematic.
// No map tiles, no city tour, no live data. Server-rendered at day 90, so it reads correctly with no
// animation. Plays once (9s) when it comes on screen, pauses while off screen or in a hidden tab, then
// rests on day 90. Reduced motion keeps day 90.
// Smooth motion (progress bar, clock hands, chart lines) runs as compositor animations (transform
// only), and their clock drives the rest: pins and numbers are written to the DOM 10 times a second.
// With motion allowed everything starts at day 0 from first paint (see countFromZero.js); with
// reduced motion or no JS it shows day 90.

const DURATION = 9000
const STEP_MS = 100
const PINS = 49
const RING = 182.2
const ease = (p) => p * p * (3 - 2 * p)
const pinColor = (n) => (n <= 3 ? '#168650' : n <= 10 ? '#b85f10' : '#d54a50')
const pinText = (n) => (n > 20 ? '20+' : String(n))

function monthLabel(day) {
  if (day === 0) return 'Starting point'
  if (day === 90) return '3 months · Day 90'
  if (day % 30 === 0) return `${day / 30} month${day === 30 ? '' : 's'} complete`
  return `Month ${Math.ceil(day / 30)} of 3`
}

function linePoints(p, scale) {
  const points = []
  for (let i = 0; i <= 40; i++) {
    const x = (i / 40) * p
    points.push(`${(x * 300).toFixed(1)},${(80 - 70 * scale * ease(x)).toFixed(1)}`)
  }
  return points.join(' ')
}

// Everything shown at time t (ms) of the simulation.
function frame(t) {
  const p = Math.min(1, t / DURATION)
  const e = ease(p)
  let top3 = 0
  const pins = Array.from({ length: PINS }, (_, i) => {
    const d = Math.hypot((i % 7) - 3, Math.floor(i / 7) - 3)
    const start = 12 + ((i * 13) % 17)
    const end = d < 2.3 ? 1 : d < 4 ? 2 + (i % 2) : 4 + (i % 3)
    const q = Math.max(0, Math.min(1, (e - d * 0.035) * 1.22))
    const n = Math.round(start + (end - start) * q)
    if (n <= 3) top3++
    return n
  })
  const day = Math.round(p * 90)
  return {
    p,
    pins,
    day: `Day ${day} / 90`,
    month: monthLabel(day),
    coverage: `${Math.round((top3 / PINS) * 100)}%`,
    leads: leadPanels.map((panel) => String(Math.round(e * panel.target))),
    status: leadPanels.map((panel) => (p > panel.at ? panel.done : 'Waiting')),
  }
}

const FINAL = frame(DURATION)
const ZERO = frame(0)
// The chart lines are drawn once at full length and revealed by a transform (see createAnims).
const LINES = leadPanels.map((panel) => linePoints(1, panel.line))

export default function RankingTimelapse({ note }) {
  const rootRef = useRef(null)
  const pinRefs = useRef([])
  const leadRefs = useRef([])
  const statusRefs = useRef([])
  const lineRefs = useRef([])
  const r = { day: useRef(null), month: useRef(null), minute: useRef(null), hour: useRef(null), ring: useRef(null), coverage: useRef(null), progress: useRef(null) }
  const elapsedRef = useRef(DURATION)
  const shownRef = useRef(FINAL)
  const animsRef = useRef([])

  const [started, setStarted] = useState(false)
  const [done, setDone] = useState(false)
  const [paused, setPaused] = useState(false)
  // Replay pressed by the visitor: plays even with reduced motion (it was asked for).
  const [userPlay, setUserPlay] = useState(false)

  const reduced = useReducedMotion()
  const onScreen = useOnScreen(rootRef)
  const pageVisible = usePageVisible()
  const active = onScreen && pageVisible && !paused && (!reduced || userPlay) && !done

  // Write a frame to the DOM, touching only what changed since the last one.
  const apply = useCallback((f) => {
    const prev = shownRef.current
    f.pins.forEach((n, i) => {
      const el = pinRefs.current[i]
      if (!el || (prev !== f && prev.pins[i] === n)) return
      el.firstChild.textContent = pinText(n)
      el.style.background = pinColor(n)
    })
    const set = (ref, text) => ref.current && ref.current.textContent !== text && (ref.current.textContent = text)
    set(r.day, f.day)
    set(r.month, f.month)
    set(r.coverage, f.coverage)
    r.ring.current?.setAttribute('stroke-dashoffset', (RING * (1 - f.p)).toFixed(1))
    f.leads.forEach((text, i) => set({ current: leadRefs.current[i] }, text))
    f.status.forEach((text, i) => set({ current: statusRefs.current[i] }, text))
    shownRef.current = f
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Compositor animations for the smooth parts, created once (motion allowed only) and kept paused
  // until playing. Linear over the whole run, so their time is the simulation time.
  const createAnims = () => {
    if (animsRef.current.length) return
    const opts = { duration: DURATION, easing: 'linear', fill: 'both' }
    const add = (el, from, to) => el?.animate && animsRef.current.push(el.animate([{ transform: from }, { transform: to }], opts))
    add(r.progress.current, 'scaleX(0)', 'scaleX(1)')
    add(r.minute.current, 'rotate(0deg)', 'rotate(1080deg)')
    add(r.hour.current, 'rotate(0deg)', 'rotate(360deg)')
    // Each chart line is revealed left to right: its clip box slides in while the line inside
    // slides the other way, so the line itself stays still.
    lineRefs.current.forEach((clip) => {
      add(clip, 'translateX(-100%)', 'none')
      add(clip?.firstChild, 'translateX(100%)', 'none')
    })
    animsRef.current.forEach((a) => a.pause())
  }
  const seek = (t) => animsRef.current.forEach((a) => (a.currentTime = t))
  const clock = () => (animsRef.current.length ? Number(animsRef.current[0].currentTime) : elapsedRef.current)

  const finish = useCallback(() => {
    elapsedRef.current = DURATION
    animsRef.current.forEach((a) => {
      a.currentTime = DURATION
      a.pause()
    })
    apply(FINAL)
    setDone(true)
  }, [apply])

  // On mount, before paint: with motion allowed, rewind to day 0 (it plays when it comes on screen);
  // with reduced motion, stay on day 90. Either way, drop the pre-paint CSS placeholder.
  useLayoutEffect(() => {
    if (motionAllowed()) {
      createAnims()
      elapsedRef.current = 0
      apply(ZERO)
    } else {
      setDone(true)
    }
    releaseCountZero()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Reduced motion switched on later: stay on day 90.
  useEffect(() => {
    if (reduced) finish()
  }, [reduced, finish])

  // First time on screen: play.
  useEffect(() => {
    if (!started && onScreen && pageVisible && !reduced) setStarted(true)
  }, [started, onScreen, pageVisible, reduced])

  useEffect(() => {
    if (!active || !started) return
    createAnims()
    const anims = animsRef.current
    seek(elapsedRef.current)
    anims.forEach((a) => a.play())
    let timer
    let last = performance.now()
    const tick = () => {
      const now = performance.now()
      const t = anims.length ? clock() : elapsedRef.current + Math.min(now - last, 250)
      last = now
      elapsedRef.current = Math.min(DURATION, t)
      if (elapsedRef.current >= DURATION) return finish()
      apply(frame(elapsedRef.current))
      timer = setTimeout(tick, STEP_MS)
    }
    timer = setTimeout(tick, STEP_MS)
    return () => {
      clearTimeout(timer)
      if (anims.length) elapsedRef.current = Math.min(DURATION, clock())
      anims.forEach((a) => a.pause())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, started, apply, finish])

  const replay = () => {
    createAnims()
    elapsedRef.current = 0
    seek(0)
    apply(ZERO)
    setStarted(true)
    setPaused(false)
    setUserPlay(true)
    setDone(false)
  }

  return (
    <div ref={rootRef} id="ranking-sim">
      <div className={styles.layout}>
        <section className={styles.panel} aria-labelledby="ranking-heading">
          <div className={styles.top}>
            <h2 id="ranking-heading">Your search ranking over time</h2>
            <span className={styles.tag}>90-day time lapse</span>
          </div>
          <p className={styles.sub}>
            Google Business Profile ranking simulation · Cleveland, Ohio
            <br />
            Example search: “contractor near me”
          </p>
          <div className={styles.map} role="img" aria-label="Illustrative local ranking grid over a Cleveland schematic map (example data)">
            <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 500 450">
              <rect fill="#e9eee5" height="450" width="500" />
              <path d="M0 0H500V8L445 30 390 47 345 68 280 90 245 100 220 130 165 143 95 170 0 192Z" fill="#aed7ea" />
              <path d="M245 105Q200 150 250 170T246 215Q210 240 273 270T300 340L325 450" fill="none" stroke="#aed7ea" strokeWidth="12" />
              <g fill="none" stroke="#fff" strokeWidth="5">
                <path d="M0 205L240 130 500 55M0 250L500 140M0 315L500 230M0 390L500 325M45 165L60 450M115 140L130 450M180 130L195 450M320 80L335 450M400 40L415 450M470 20L485 450" />
              </g>
              <g fill="none" stroke="#f9c97f" strokeWidth="7">
                <path d="M0 225L230 145 500 65M230 145L170 300 60 450M255 150L300 450M0 405L500 380" />
              </g>
              <g fill="#42566a" fontFamily="system-ui" fontSize="11" fontWeight="700" paintOrder="stroke" stroke="#e9eee5" strokeWidth="3">
                <text fill="#397a9c" fontSize="24" fontStyle="italic" stroke="none" x="80" y="65">
                  Lake Erie
                </text>
                <text x="218" y="118">Downtown</text>
                <text x="25" y="200">Lakewood</text>
                <text x="145" y="220">Ohio City</text>
                <text x="205" y="265">Tremont</text>
                <text x="355" y="150">University Circle</text>
                <text x="370" y="235">Cleveland Heights</text>
                <text x="362" y="310">Shaker Heights</text>
                <text x="55" y="340">Brooklyn</text>
                <text x="170" y="430">Parma</text>
                <text x="320" y="425">Garfield Heights</text>
                <text x="25" y="435">N ↑</text>
              </g>
            </svg>
            <div className={styles.mapcredit} aria-hidden="true">
              Cleveland schematic map
            </div>
            <div className={styles.pins} aria-hidden="true">
              {FINAL.pins.map((n, i) => (
                <span
                  key={i}
                  ref={(el) => (pinRefs.current[i] = el)}
                  className={styles.pin}
                  data-zero={pinText(ZERO.pins[i])}
                  style={{ background: pinColor(n), '--zero-bg': pinColor(ZERO.pins[i]) }}
                >
                  <span>{pinText(n)}</span>
                </span>
              ))}
            </div>
          </div>
          <div className={styles.legend} aria-label="Google ranking legend" role="group">
            {legend.map((item) => (
              <div key={item.label}>
                <i className={styles.dot} style={{ background: item.color }}>
                  {item.label}
                </i>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.note}</small>
                </span>
              </div>
            ))}
          </div>
          <div className={styles.timeline}>
            <div aria-hidden="true" className={styles.clock}>
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" fill="#15283a" r="29" stroke="#3a5067" strokeWidth="2" />
                <circle
                  ref={r.ring}
                  className={styles.clockRing}
                  cx="32"
                  cy="32"
                  fill="none"
                  r="29"
                  stroke="#58e8a0"
                  strokeDasharray={RING}
                  strokeDashoffset="0"
                  strokeWidth="2.5"
                  transform="rotate(-90 32 32)"
                />
                <path d="M32 8v5M56 32h-5M32 56v-5M8 32h5" stroke="#a8b6ca" strokeLinecap="round" strokeWidth="2" />
              </svg>
              <i ref={r.hour} className={styles.hourHand} />
              <i ref={r.minute} className={styles.minuteHand} />
              <i className={styles.hub} />
            </div>
            <div>
              <small>YOUR POTENTIAL 90-DAY JOURNEY</small>
              <div className={styles.dayread} data-zero={ZERO.day}>
                <span ref={r.day}>{FINAL.day}</span>
              </div>
              <div className={`${styles.sub} ${styles.month}`} data-zero={ZERO.month}>
                <span ref={r.month}>{FINAL.month}</span>
              </div>
            </div>
          </div>
          <div className={styles.track} aria-hidden="true">
            <i ref={r.progress} />
          </div>
          <div className={styles.ticks} aria-hidden="true">
            <span>Start</span>
            <span>Month 1</span>
            <span>Month 2</span>
            <span>Month 3</span>
          </div>
          <div className={styles.top}>
            <span className={styles.sub}>Top 3 coverage</span>
            <strong className={styles.coverage} data-zero={ZERO.coverage}>
              <span ref={r.coverage}>{FINAL.coverage}</span>
            </strong>
          </div>
        </section>

        <div className={styles.stack}>
          {leadPanels.map((panel, i) => (
            <section key={panel.title} className={styles.panel} aria-label={`${panel.title.slice(2)}, example figures`}>
              <div className={styles.top}>
                <h2>{panel.title}</h2>
                <span className={styles.tag}>{panel.tag}</span>
              </div>
              <div className={styles.metric}>
                <b className={styles.counter} data-zero={ZERO.leads[i]}>
                  <span className={styles.counterSizer} aria-hidden="true">
                    {panel.target}
                  </span>
                  <span ref={(el) => (leadRefs.current[i] = el)}>{FINAL.leads[i]}</span>
                </b>{' '}
                <span>leads / month · example</span>
              </div>
              <div className={styles.chart} aria-hidden="true">
                <svg preserveAspectRatio="none" viewBox="0 0 300 85">
                  <path d="M0 80H300M0 40H300" fill="none" stroke="#304155" strokeDasharray="4 5" />
                </svg>
                <div ref={(el) => (lineRefs.current[i] = el)} className={styles.lineClip}>
                  <svg preserveAspectRatio="none" viewBox="0 0 300 85">
                    <polyline
                      fill="none"
                      points={LINES[i]}
                      stroke="#60e4b1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                    />
                  </svg>
                </div>
              </div>
              <div className={styles.request}>
                <span>{panel.request}</span>
                <b className={styles.counter} data-zero={ZERO.status[i]}>
                  <span className={styles.counterSizer} aria-hidden="true">
                    {panel.done}
                  </span>
                  <span ref={(el) => (statusRefs.current[i] = el)}>{FINAL.status[i]}</span>
                </b>
              </div>
            </section>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        <small>{note}</small>
        {/* One control: Pause while playing (Play when paused, aria-pressed), Replay once it reaches
            day 90. With reduced motion it starts at day 90, so only Replay shows. It stays the same
            element throughout, so keyboard focus is kept when its label changes. */}
        <button
          type="button"
          className={styles.control}
          onClick={() => (done ? replay() : setPaused((p) => !p))}
          aria-pressed={done ? undefined : paused}
          aria-label={`${done ? 'Replay' : paused ? 'Play' : 'Pause'} the 90-day time lapse`}
        >
          {done ? 'Replay' : paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  )
}
