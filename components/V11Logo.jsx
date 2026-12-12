/* eslint-disable @next/next/no-img-element */
// V11 logo, cropped to the prototype's 950:550 frame and exported at exactly 1x, 2x and 3x of each
// displayed width (lossless PNG, Lanczos downscale from the prototype's full-colour original).
// 3x covers scaled displays and browser zoom (e.g. 150% zoom on a 2x screen = 3 device px per CSS px).
// Plain <img srcset> rather than next/image: the optimizer re-encodes to lossy AVIF/WebP, which
// roughens the logo's soft edges.

const src = (w) => `/images/logo/logo-v11-${w}.png`
const set = (w) => `${src(w)} 1x, ${src(w * 2)} 2x, ${src(w * 3)} 3x`

// Nav: 115px wide on mobile, 145px from the lg breakpoint (1024px). Footer: 115px.
export default function V11Logo({ responsive = false, priority = false }) {
  const img = (
    <img
      src={src(115)}
      srcSet={set(115)}
      alt="YO Marketing Co"
      width={950}
      height={550}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      loading={priority ? 'eager' : 'lazy'}
      className="block h-auto w-full"
    />
  )
  if (!responsive) return img
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={set(145)} />
      {img}
    </picture>
  )
}
