// The one-shot "crush" animation, ported from the V11 prototype (crush.html) to the Web Animations API.
// Loaded with a dynamic import only when CrushSection is near the viewport.
// No demo pointer, no automatic clicks, no scrolling: it only animates the artwork, badge and action row.
import { CRUSH_ART, CHIPS, chipPolygon, FINAL_LOWER_CLIP } from './crushArt'

export function playCrush({ headline, pieces, fx, badge, action }) {
  const animations = []
  const animate = (el, frames, options) => {
    const a = el.animate(frames, { fill: 'both', ...options })
    animations.push(a)
    return a
  }
  const settle = (a) => a.finished.catch(() => {})

  // Slices drop in: the five top groups one after another, then the bottom row.
  pieces.forEach((el, i) =>
    animate(
      el,
      [
        { transform: 'translateY(-34vh) scale(1.06)', opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.14 },
        { transform: 'translateY(7px) scale(1,.96)', opacity: 1, offset: 0.72 },
        { transform: 'translateY(-4px)', opacity: 1, offset: 0.86 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: i < 5 ? 220 : 300, delay: i < 5 ? i * 55 : 310 + (i - 5) * 95, easing: 'cubic-bezier(.45,0,.8,1)' }
    )
  )

  // Impact shake.
  animate(
    headline,
    [
      { transform: 'none' },
      { transform: 'translate(5px,5px)' },
      { transform: 'translate(-5px,-3px)' },
      { transform: 'translate(2px,2px)' },
      { transform: 'none' },
    ],
    { duration: 150, delay: 610 }
  )

  for (const [el, delay] of [
    [badge, 680],
    [action, 800],
  ]) {
    animate(el, [{ opacity: 0, transform: 'translateY(18px) scale(.96)' }, { opacity: 1, transform: 'none' }], {
      duration: 240,
      delay,
      easing: 'cubic-bezier(.2,.8,.2,1)',
    })
  }

  // Debris burst.
  for (let i = 0; i < 32; i++) {
    const d = document.createElement('i')
    Object.assign(d.style, {
      position: 'absolute',
      left: `${12 + ((i * 37) % 76)}%`,
      top: `${65 + ((i * 13) % 22)}%`,
      width: `${3 + (i % 7)}px`,
      height: `${3 + (i % 5)}px`,
      background: '#ed3737',
      clipPath: 'polygon(0 20%,90% 0,65% 100%)',
    })
    fx.append(d)
    animate(
      d,
      [
        { opacity: 0, transform: 'none' },
        { opacity: 1, offset: 0.12 },
        { opacity: 0, transform: `translate(${(i % 2 ? 1 : -1) * (30 + i * 4)}px,${25 + i * 3}px) rotate(${i * 39}deg)` },
      ],
      { duration: 470, delay: 590 + (i % 5) * 13 }
    )
  }

  // Fracture: chips break off "COMPETITION" and fall; the bottom slice keeps the holes.
  let fractureTimer
  const fractured = new Promise((resolve) => {
    fractureTimer = setTimeout(() => {
      CHIPS.forEach((chip, i) => {
        const s = document.createElement('div')
        Object.assign(s.style, {
          position: 'absolute',
          inset: '0',
          background: `url('${CRUSH_ART.src}') center/100% 100% no-repeat`,
          clipPath: `polygon(${chipPolygon(chip).join(',')})`,
        })
        fx.append(s)
        const dir = i % 2 ? 1 : -1
        animate(
          s,
          [
            { transform: 'none', opacity: 1 },
            { transform: `translate(${dir * 8}px,12px) rotate(${dir * 3}deg)`, opacity: 1, offset: 0.24 },
            { transform: `translate(${dir * (15 + i * 7)}px,${80 + i * 14}px) rotate(${i % 2 ? 18 : -20}deg)`, opacity: 0 },
          ],
          { duration: 600 + i * 45, easing: 'cubic-bezier(.4,.05,.8,1)' }
        )
      })
      pieces[6].style.clipPath = FINAL_LOWER_CLIP
      resolve()
    }, 650)
  })

  const finished = fractured.then(() => Promise.all(animations.map(settle)))

  // Drops every fill and temporary element; the caller's CSS then holds the final frame.
  const cleanup = () => {
    clearTimeout(fractureTimer)
    animations.forEach((a) => a.cancel())
    fx.replaceChildren()
  }

  return { finished, cleanup }
}
