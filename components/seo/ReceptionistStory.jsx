'use client'

import Image from 'next/image'
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useOnScreen, usePageVisible, useReducedMotion } from '@/components/motion/useMotion'
import {
  callStates,
  crmColumns,
  crmMessages,
  crmNames,
  crmNotes,
  crmStart,
  storySteps,
} from './demoData'
import styles from './ReceptionistStory.module.css'

// Receptionist + CRM story (prototype seo.html): two example customer journeys, an example call
// and an example CRM board. Plays through once when it comes on screen, then rests on the final
// step. It pauses while off screen or in a hidden tab and resumes where it left off. Reduced motion
// shows the final state at once. The steps can always be clicked through by hand.

const WAVE_X = Array.from({ length: 36 }, (_, i) => 2 + i * 4)
const STEP_DELAY = (step) => (step === 0 ? 1900 : step === 2 ? 3500 : 5500)
const QUERIES = ['home buyers near me', 'construction companies near me']
const BUSINESSES = ['Summit Home Buyers', 'Oak & Stone Construction']

const GoogleLogo = () => (
  <div className={styles.googlelogo} aria-hidden="true">
    <span style={{ color: '#4285f4' }}>G</span>
    <span style={{ color: '#ea4335' }}>o</span>
    <span style={{ color: '#fbbc05' }}>o</span>
    <span style={{ color: '#4285f4' }}>g</span>
    <span style={{ color: '#34a853' }}>l</span>
    <span style={{ color: '#ea4335' }}>e</span>
  </div>
)
const Cursor = () => (
  <div className={styles.browsercursor} aria-hidden="true">
    ➤
  </div>
)
const Status = ({ title, body }) => (
  <div className={styles.statuscard}>
    <div className={`${styles.big} ${styles.success}`}>{title}</div>
    <p>{body}</p>
  </div>
)

function SearchScreen({ query, typed }) {
  return (
    <>
      <GoogleLogo />
      <div className={styles.searchbox}>{typed == null ? query : query.slice(0, typed)}</div>
      <div className={styles.searchHint}>Google Search &nbsp;· &nbsp;I&apos;m Feeling Lucky</div>
    </>
  )
}

function ResultsScreen({ query, business }) {
  return (
    <>
      <div className={styles.miniGoogle}>Google</div>
      <div className={styles.searchbox}>{query}</div>
      <div className={styles.searchtabs}>All &nbsp; Maps &nbsp; Images &nbsp; More</div>
      <div className={`${styles.result} ${styles.first}`}>
        <small>🌐 {business.toLowerCase().replaceAll(' ', '')}.example</small>
        {business}
        <small>Local experts · Get a free estimate today.</small>
      </div>
      <div className={styles.result}>
        Local service professionals<small>Compare providers near you.</small>
      </div>
      <Cursor />
    </>
  )
}

function SiteScreen({ business, cta, headline }) {
  return (
    <>
      <div className={styles.webnav}>
        <span>{business}</span>
        <span>Home &nbsp; Services &nbsp; Contact</span>
      </div>
      <div className={styles.webhero}>
        <b>{headline}</b>
        <p>Local experts. Friendly service. Request a free estimate.</p>
        <div className={styles.mockbtn}>{cta} →</div>
      </div>
      <div className={styles.websection}>
        Trusted local service
        <br />
        <small>Tell us how we can help.</small>
      </div>
      <Cursor />
    </>
  )
}

// Screen content per step: [left journey, right journey].
function screens(step, typed) {
  switch (step) {
    case 0:
      return [<SearchScreen key="a" query={QUERIES[0]} typed={typed} />, <SearchScreen key="b" query={QUERIES[1]} typed={typed} />]
    case 1:
      return [<ResultsScreen key="a" query={QUERIES[0]} business={BUSINESSES[0]} />, <ResultsScreen key="b" query={QUERIES[1]} business={BUSINESSES[1]} />]
    case 2:
      return [
        <SiteScreen key="a" business={BUSINESSES[0]} cta="Get my cash offer" headline="Sell your home with confidence." />,
        <SiteScreen key="b" business={BUSINESSES[1]} cta="Contact us" headline="Built right. Built to last." />,
      ]
    case 3:
      return [
        <>
          <b className={styles.formTitle}>Request your cash offer</b>
          <span className={styles.fieldlabel}>Full name</span>
          <div className={styles.mockform}>Alex Morgan</div>
          <span className={styles.fieldlabel}>Property address</span>
          <div className={styles.mockform}>24 Oak Lane</div>
          <span className={styles.fieldlabel}>Email address</span>
          <div className={styles.mockform}>alex@example.com</div>
          <div className={styles.mockbtn}>Submit request →</div>
          <Cursor />
        </>,
        <>
          <b className={styles.formTitle}>Let’s talk about your project</b>
          <div className={styles.statuscard}>
            <b>Oak &amp; Stone Construction</b>
            <p>Speak with our team about your free estimate.</p>
            <div className={styles.mockbtn}>☎ Call now</div>
          </div>
          <Cursor />
        </>,
      ]
    case 4:
      return [
        <Status key="a" title="✓ Form submitted" body="Alex’s contact information has been captured." />,
        <div key="b" className={styles.statuscard}>
          <div className={styles.big}>☎ Incoming call</div>
          <p>Construction estimate requested</p>
          <div className={styles.mockbtn}>Connected to receptionist</div>
        </div>,
      ]
    case 5:
      return [
        <div key="a" className={`${styles.statuscard} ${styles.spamCard}`}>
          <div className={`${styles.big} ${styles.spam}`}>Spam call screened</div>
          <p>Unsolicited sales pitch · No interruption to your work.</p>
          <b className={styles.spam}>✕ Filtered out</b>
        </div>,
        <Status key="b" title="✓ Qualified lead" body="Home renovation · Estimate requested · Contact details confirmed." />,
      ]
    default:
      return [
        <>
          <b>Lead inbox</b>
          <div className={styles.statuscard}>
            <b>✓ Alex Morgan</b>
            <p>Website form · Contact details delivered</p>
            <b>✓ Construction estimate</b>
            <p>Phone lead · Qualified</p>
          </div>
        </>,
        <>
          <b>Appointment calendar</b>
          <div className={styles.statuscard}>
            <b>Tuesday · 10:00 AM</b>
            <p>Home renovation estimate</p>
            <div className={styles.success}>✓ Appointment booked</div>
          </div>
        </>,
      ]
  }
}

const address = (step, i) =>
  step < 2 ? 'google.com' : step < 5 ? ['summithomebuyers.example', 'oakstoneconstruction.example'][i] : 'Lead management'

// Example CRM board: each tick moves every card one column right and adds a new card every other tick.
function crmStep(state) {
  const tick = state.tick + 1
  const counts = [...state.counts]
  let event = state.event
  const cards = []
  for (const card of state.cards) {
    if (card.stage === 3) continue
    const stage = card.stage + 1
    counts[stage]++
    event = crmMessages[stage]
    cards.push({ ...card, stage, note: crmNotes[stage] })
  }
  let nextId = state.nextId
  if (tick % 2 === 0) {
    cards.push({
      id: nextId++,
      name: crmNames[(tick / 2 - 1) % crmNames.length],
      note: tick % 4 === 0 ? 'Phone call' : 'Google · web form',
      stage: 0,
    })
    counts[0]++
  }
  return { tick, counts, event, cards, nextId }
}

const CRM_INITIAL = {
  tick: 0,
  counts: crmStart.counts,
  event: 'Waiting for new leads',
  cards: [{ id: 0, name: crmStart.card.name, note: crmStart.card.source, stage: 0 }],
  nextId: 1,
}
// The board ticks every 2.4s for about as long as the story plays, then rests on this state.
const CRM_TICKS = 12
const CRM_FINAL = Array.from({ length: CRM_TICKS }).reduce((state) => crmStep(state), CRM_INITIAL)
const LAST_STEP = storySteps.length - 1

// Text that changes per step sits on top of every other version of itself (hidden), so its box is
// always as tall as the longest version and nothing below it moves when the step changes.
function Stack({ items, current, className }) {
  return (
    <div className={`${styles.stack} ${className || ''}`}>
      {items.map((item, i) => (
        <div key={i} className={i === current ? undefined : styles.stackHidden} aria-hidden={i === current ? undefined : true}>
          {item}
        </div>
      ))}
    </div>
  )
}

const EVENTS = ['Waiting for new leads', ...crmMessages]

// The parts below are memoised so a step change, a typed character or a CRM tick re-renders only
// the part that changed.
const CrmBoard = memo(function CrmBoard({ crm, cardEls }) {
  return (
    <div className={styles.crmSide}>
      <div className={styles.crmKicker}>CRM &amp; follow-up · demo</div>
      <div className={styles.crmPipeline}>
        {crmColumns.map((column, c) => (
          <div key={column} className={styles.crmCol}>
            <span>{column}</span>
            <b>{crm.counts[c]}</b>
            <div className={styles.crmLane}>
              {crm.cards
                .filter((card) => card.stage === c)
                .map((card) => (
                  <div
                    key={card.id}
                    ref={(el) => (el ? cardEls.current.set(card.id, el) : cardEls.current.delete(card.id))}
                    className={`${styles.crmTicket} ${card.stage === 3 ? styles.won : ''}`}
                  >
                    <b>{card.name}</b>
                    <em>{card.note}</em>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <Stack className={styles.crmEvent} current={Math.max(0, EVENTS.indexOf(crm.event))} items={EVENTS} />
      <div className={styles.crmFooter}>We track every lead and automate the follow-up process.</div>
    </div>
  )
})

const CallPanel = memo(function CallPanel({ step, waveRefs }) {
  const mode = callStates[step][0]
  return (
    <div className={styles.callpanel} data-mode={mode}>
      <div className={styles.callhead}>
        <div className={styles.callring}>
          <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 18a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2.1L7.7 10a16 16 0 0 0 6.3 6.3l1.2-1.3a2 2 0 0 1 2.1-.6l3 .5a2 2 0 0 1 1.7 2z" />
          </svg>
        </div>
        <Stack
          className={styles.calllabels}
          current={step}
          items={callStates.map(([, title, subtitle]) => (
            <>
              <b>
                {title} <span className={styles.exampleTag}>Example call</span>
              </b>
              <span>{subtitle}</span>
            </>
          ))}
        />
        <div aria-hidden="true" className={styles.wave}>
          <svg className={styles.voiceWave} preserveAspectRatio="none" viewBox="0 0 144 48">
            {WAVE_X.map((x, i) => (
              <line key={x} ref={(el) => (waveRefs.current[i] = el)} x1={x} x2={x} y1="22.7" y2="25.3" />
            ))}
          </svg>
        </div>
      </div>
      <Stack className={styles.agentstate} current={step} items={callStates.map((state) => state[3])} />
    </div>
  )
})

const Journeys = memo(function Journeys({ step, typed }) {
  const [screenA, screenB] = screens(step, typed)
  return (
    <div className={styles.storygrid}>
      {[
        ['01 / CUSTOMER JOURNEY', 'Real estate business', 'From search to customer inquiry', screenA],
        ['02 / CUSTOMER JOURNEY', 'Construction business', 'From search to booked estimate', screenB],
      ].map(([kicker, title, foot, screen], i) => (
        <div key={title} className={styles.journey}>
          <div className={styles.industry}>
            <span>{kicker}</span>
            <h3>{title}</h3>
          </div>
          <div className={styles.mac} aria-hidden="true">
            <div className={styles.screen}>
              <div className={styles.chrome}>
                <span className={styles.traffic}>
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.address}>{address(step, i)}</span>
              </div>
              <div key={step} className={`${styles.screenbody} ${styles.reveal}`}>
                {screen}
              </div>
            </div>
            <div className={styles.stand} />
            <div className={styles.foot} />
          </div>
          <div className={styles.journeyfoot}>{foot}</div>
        </div>
      ))}
    </div>
  )
})

export default function ReceptionistStory({ copy }) {
  const sectionRef = useRef(null)
  const waveRefs = useRef([])
  const cardEls = useRef(new Map())
  const prevRects = useRef(null)

  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState(null) // characters typed in step 0 (null = full text)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false) // played through once: rest on the final state
  const [crm, setCrm] = useState(CRM_INITIAL)

  const reduced = useReducedMotion()
  const onScreen = useOnScreen(sectionRef)
  const pageVisible = usePageVisible()
  const active = onScreen && pageVisible && !paused && !reduced && !done
  const mode = callStates[step][0]

  const finish = () => {
    setStep(LAST_STEP)
    setCrm(CRM_FINAL)
    setDone(true)
  }

  // Reduced motion: no playback, show the final state at once.
  useEffect(() => {
    if (reduced) finish()
  }, [reduced])

  // Auto-advance through the steps once; the last step ends the story.
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => (step < LAST_STEP ? setStep(step + 1) : finish()), STEP_DELAY(step))
    return () => clearTimeout(timer)
  }, [active, step])

  // Type the search query on step 0.
  useEffect(() => {
    if (step !== 0 || !active) {
      setTyped(null)
      return
    }
    let n = 0
    setTyped(0)
    const longest = Math.max(...QUERIES.map((q) => q.length))
    const timer = setInterval(() => {
      n++
      setTyped(n)
      if (n >= longest) clearInterval(timer)
    }, 42)
    return () => clearInterval(timer)
  }, [step, active])

  // Example CRM board ticks every 2.4s while active; cards slide between columns (FLIP).
  useEffect(() => {
    if (!active || crm.tick >= CRM_TICKS) return
    const timer = setInterval(() => {
      prevRects.current = new Map([...cardEls.current].map(([id, el]) => [id, el.getBoundingClientRect()]))
      setCrm(crmStep)
    }, 2400)
    return () => clearInterval(timer)
  }, [active, crm.tick])

  useLayoutEffect(() => {
    const before = prevRects.current
    prevRects.current = null
    if (!before) return
    for (const [id, el] of cardEls.current) {
      const old = before.get(id)
      if (!old) continue
      const now = el.getBoundingClientRect()
      const dx = old.left - now.left
      const dy = old.top - now.top
      if (dx || dy) {
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
          duration: 650,
          easing: 'cubic-bezier(.2,.8,.2,1)',
        })
      }
    }
  }, [crm])

  // Voice wave: drawn only while the example call is ringing or talking and the story is active.
  useEffect(() => {
    const lines = waveRefs.current
    const flat = () => lines.forEach((line) => line && (line.setAttribute('y1', '22.7'), line.setAttribute('y2', '25.3')))
    const talking = mode === 'talk' || mode === 'filter'
    if (!active || !(talking || mode === 'ring')) {
      flat()
      return
    }
    let frame
    let last = 0
    const draw = (ms) => {
      frame = requestAnimationFrame(draw)
      if (ms - last < 30) return
      last = ms
      const t = ms / 1000
      lines.forEach((line, i) => {
        if (!line) return
        const envelope = 0.22 + 0.78 * Math.pow(Math.sin((i / 35) * Math.PI), 0.7)
        const syllable = Math.pow(Math.max(0, Math.sin(t * 4.8) + 0.45 * Math.sin(t * 9.1)), 1.3)
        const texture = Math.abs(Math.sin(i * 1.71 + t * 12) * Math.cos(i * 0.39 - t * 5))
        const h = talking
          ? 1.5 + Math.min(20, 19 * envelope * texture * syllable)
          : 2 + 8 * envelope * Math.abs(Math.sin(t * 8))
        line.setAttribute('y1', String(24 - h))
        line.setAttribute('y2', String(24 + h))
      })
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      flat()
    }
  }, [active, mode])

  return (
    <section
      ref={sectionRef}
      id="story"
      className={`${styles.story} ${active ? styles.active : ''}`}
      aria-labelledby="story-heading"
    >
      <div className={styles.eyebrow}>{copy.eyebrow}</div>
      <h2 id="story-heading">{copy.heading}</h2>
      <p>{copy.intro}</p>

      <div className={styles.agent}>
        <div className={styles.agenttop}>
          <div className={styles.agentperson}>
            <Image
              src="/images/seo/receptionist.webp"
              alt="Illustrative portrait of a receptionist"
              width={94}
              height={94}
              className={styles.agentphoto}
            />
            <div className={styles.agentintro}>
              <div className={styles.agentbadge}>● Human-powered lead capture</div>
              <h3>US based receptionist</h3>
              <small>Your company name · Your custom script</small>
            </div>
          </div>

          <CrmBoard crm={crm} cardEls={cardEls} />
        </div>

        <CallPanel step={step} waveRefs={waveRefs} />
      </div>

      <Journeys step={step} typed={step === 0 ? typed : null} />

      <div className={styles.timeline} role="group" aria-label="Story steps">
        {storySteps.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={`${styles.button} ${i === step ? styles.on : ''}`}
            aria-current={i === step ? 'step' : undefined}
            onClick={() => setStep(i)}
          >
            {s.name}
          </button>
        ))}
      </div>
      <Stack
        className={styles.storyline}
        current={step}
        items={storySteps.map((st, i) => (
          <>
            <span className={styles.stagekicker}>
              Step {i + 1} of {storySteps.length} · {st.name}
            </span>
            <strong>{st.line}</strong>
          </>
        ))}
      />
      {/* One button throughout (keeps keyboard focus): Pause/Play while playing, Replay once done.
          With reduced motion there is nothing to play, so it is hidden but keeps its space. */}
      <button
        type="button"
        className={`${styles.button} ${reduced ? styles.invisible : ''}`}
        aria-pressed={done ? undefined : paused}
        onClick={() => {
          if (!done) return setPaused((p) => !p)
          setCrm(CRM_INITIAL)
          setStep(0)
          setPaused(false)
          setDone(false)
        }}
      >
        {done ? 'Replay story' : paused ? 'Play story' : 'Pause story'}
      </button>
      <div className={styles.closing}>{copy.closing}</div>
      <p>{copy.copy}</p>
      <div className={styles.note}>{copy.note}</div>
    </section>
  )
}
