import { useEffect, useState } from 'react'
import { isStormPaused, onStormPause, setStormPaused } from './immersive/weather'

/**
 * Footer switch (v14): pauses the snow, ambient strikes and the CSS loops for this visit (no storage).
 * Hidden under reduced motion, where the storm is already still. Renders "Pause storm" on the server and on first
 * paint, so hydration always matches.
 */
export function PauseStorm() {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setPaused(isStormPaused())
    return onStormPause(setPaused)
  }, [])

  return (
    <button type="button" className="pause-storm" aria-pressed={paused} onClick={() => setStormPaused(!paused)}>
      <span aria-hidden className="pause-storm__icon" data-paused={paused} />
      {paused ? 'Resume storm' : 'Pause storm'}
    </button>
  )
}
