'use client'

import { useEffect } from 'react'
import { captureAttribution } from '@/lib/attribution'

// Saves first-touch UTM / landing URL / external referrer in sessionStorage (lib/attribution.js).
// Renders nothing and only runs after hydration, so no layout shift and no hydration mismatch.
export default function AttributionCapture() {
  useEffect(() => {
    captureAttribution()
  }, [])
  return null
}
