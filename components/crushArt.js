// Geometry of the V11 "Crush your competition" artwork (prototype crush.html), shared by
// CrushSection (layout) and crushPlayer (the lazily loaded animation).

export const CRUSH_ART = { src: '/images/crush/crush-your-competition.webp', width: 1200, height: 322 }

// The headline is cut into 7 slices: five letter groups of "CRUSH YOUR" and the "COMPETITION" row.
const SPLIT = '43.3884%'
export const PIECE_CLIPS = [
  `polygon(0% 0%,25.5556% 0%,22.8889% ${SPLIT},0% ${SPLIT})`,
  `polygon(25.5556% 0%,33.5556% 0%,31.1111% ${SPLIT},22.8889% ${SPLIT})`,
  `polygon(33.5556% 0%,41.2222% 0%,38.3333% ${SPLIT},31.1111% ${SPLIT})`,
  `polygon(41.2222% 0%,48.1111% 0%,45.5556% ${SPLIT},38.3333% ${SPLIT})`,
  `polygon(48.1111% 0%,54.4444% 0%,51.6667% ${SPLIT},45.5556% ${SPLIT})`,
  `polygon(54.4444% 0%,100% 0%,100% ${SPLIT},51.6667% ${SPLIT})`,
  `polygon(0% ${SPLIT},100% ${SPLIT},100% 100%,0% 100%)`,
]

// Chips knocked out of "COMPETITION" when the top row lands (x%, y% points).
export const CHIPS = [
  [[7, 78], [9, 73], [11, 80], [10, 91], [6, 94]],
  [[22, 82], [25, 75], [27, 85], [26, 94], [21, 95]],
  [[40, 80], [43, 76], [45, 85], [44, 94], [39, 94]],
  [[61, 80], [64, 74], [66, 85], [65, 94], [60, 94]],
  [[80, 80], [83, 74], [86, 82], [85, 94], [79, 94]],
  [[94, 72], [98, 67], [99, 83], [96, 91], [93, 85]],
]

export const chipPolygon = (pts) => pts.map(([x, y]) => `${x}% ${y}%`)

// An even-odd polygon with bridged holes: the outline minus the chips.
function withHoles(outline, start) {
  const pts = [...outline, start]
  for (const chip of CHIPS) {
    const c = chipPolygon(chip)
    pts.push(...c, c[0], start)
  }
  return `polygon(evenodd,${pts.join(',')})`
}

// Final frame of the bottom slice, and of the whole artwork (used for the static final frame).
export const FINAL_LOWER_CLIP = withHoles([`0% ${SPLIT}`, `100% ${SPLIT}`, '100% 100%', '0% 100%'], `0% ${SPLIT}`)
export const FINAL_FULL_CLIP = withHoles(['0% 0%', '100% 0%', '100% 100%', '0% 100%'], '0% 0%')
