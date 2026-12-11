// Counters are server-rendered with their final values, so they read correctly with no JS or with
// reduced motion. When motion is allowed, this inline script (run before first paint) adds a class
// to <html>; CSS then shows each counter's start value (its data-zero attribute) over the hidden
// final text, so the final value never flashes before counting up. The component writes the start
// values into the DOM on mount and calls releaseCountZero(). If the app never mounts (script error),
// the class is dropped 5s after load so the final values show.
export const COUNT_ZERO_CLASS = 'count-zero'

export const countZeroScript = `(function(){if(!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement;d.classList.add('${COUNT_ZERO_CLASS}');addEventListener('load',function(){setTimeout(function(){d.classList.remove('${COUNT_ZERO_CLASS}')},5000)})})()`

export function releaseCountZero() {
  document.documentElement.classList.remove(COUNT_ZERO_CLASS)
}

export function motionAllowed() {
  return typeof window !== 'undefined' && !!window.matchMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
