import { useEffect, useState } from 'react'
import { useMotion } from './MotionProvider'

/**
 * Client-only media query. Starts at `initial` so the first client render matches the
 * pre-rendered HTML (no hydration mismatch), then syncs in an effect.
 */
export function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial)
  useEffect(() => {
    const m = window.matchMedia(query)
    const sync = () => setMatches(m.matches)
    sync()
    m.addEventListener('change', sync)
    return () => m.removeEventListener('change', sync)
  }, [query])
  return matches
}

/** The static tier for media: phones get still images only (DESIGN.md v10). */
export const STATIC_TIER = '(max-width: 759.98px)'

/**
 * True when a scene must show still images only and render no `<video>` at all:
 * during pre-render, under reduced motion, below 760px (static tier) and with Save-Data on.
 */
export function useStillsOnly() {
  const { enabled } = useMotion()
  const narrow = useMediaQuery(STATIC_TIER, true)
  const [saveData, setSaveData] = useState(false)
  useEffect(() => {
    setSaveData(Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData))
  }, [])
  return !enabled || narrow || saveData
}
