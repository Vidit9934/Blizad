/**
 * Shared, mutable weather state (no re-renders, same pattern as `story.ts`).
 * Written by Atmosphere / strike.ts, read every frame by the 2D snow, the 3D layer and the bolt fallback.
 */
/** One wind for the whole site: snow falls ~20deg off vertical, top-left to bottom-right (token --wind-angle). */
export const WIND_ANGLE = (20 * Math.PI) / 180

export const weather = {
  wind: { x: Math.sin(WIND_ANGLE), y: Math.cos(WIND_ANGLE) },
  /** 0-1, damped scroll velocity: scrolling hard blows the snow sideways. */
  gust: 0,
  /** 0-1, the strike curve while a strike plays (0 at rest). Snow, shader and fallback glow all read this. */
  flash: 0,
  /** 0-1, how close the hover/focus on a [data-strike] control is to calling a bolt down. */
  charge: 0,
  /** 0-1, eased storm intensity (snow count, wind speed). */
  stormLevel: 0.3,
  /** 0-1, where stormLevel is heading (set from the [data-storm] section on screen). */
  stormTarget: 0.3,
}

export const STORM_LEVELS = { full: 1, heavy: 0.8, medium: 0.55, light: 0.3, calm: 0.1 } as const

/**
 * "Pause storm" (footer switch). Session memory only, no storage. While paused: the snow freezes on its current
 * frame, ambient strikes stop and `html.calm` stops the CSS loops (ticker, process sweep, core ring). A strike the
 * visitor asks for (tapping the mark) still plays: it answers an action.
 */
let paused = false
const pauseListeners = new Set<(paused: boolean) => void>()

export function isStormPaused() {
  return paused
}

export function setStormPaused(value: boolean) {
  if (paused === value) return
  paused = value
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('calm', value)
  pauseListeners.forEach((listener) => listener(value))
}

export function onStormPause(listener: (paused: boolean) => void) {
  pauseListeners.add(listener)
  return () => {
    pauseListeners.delete(listener)
  }
}
