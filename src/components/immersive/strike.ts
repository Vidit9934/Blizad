/**
 * The one place that decides whether a lightning strike may fire, and plays it.
 * Every source (ambient, arrival, CTA / logo click, Ask submit) goes through `strike()`.
 *
 * A strike has two tiers with separate caps:
 *  - the BOLT: a thin jagged line plus a local impact ring (drawn by LightningLayer). Small area, so it may repeat.
 *  - the FLASH: the wide radial glow, the 3D shader burst and the snow lighting. Large area, so it is capped hard.
 *
 * Photosensitivity (WCAG 2.3.1, max 3 flashes per second). These constants are a hard cap, not a tuning knob:
 *  - MIN_FLASH_GAP_MS: never lower. FLASH_PEAK: never raise. The flash is a soft radial at <= 16% opacity.
 *  - MIN_BOLT_GAP_MS x MAX_BOLT_PULSES: 3 pulses per bolt, one bolt per 1.2s = at most 2.5 pulses per second.
 *    Do not raise the pulse count or shorten the gap.
 */
import { weather, STORM_LEVELS } from './weather'
import type { Point } from './lightning'

export const MIN_FLASH_GAP_MS = 8000
export const MIN_BOLT_GAP_MS = 1200
export const FLASH_PEAK = 0.16
export const MAX_BOLT_PULSES = 3
export const STRIKE_MS = 420
export const BOLT_MS = 560

export type StrikeSource = 'ambient' | 'arrival' | 'action' | 'ask'
/** What listeners get: where the bolt lands (viewport px), the element it struck (if any), and whether the flash joined it. */
export interface StrikeEvent {
  source: StrikeSource
  flash: boolean
  /** Where the bolt lands (viewport px) and where it leaves the sky. */
  target: Point
  origin: Point
  /** 'far' bolts are small and faint (distant weather); anything that answers a click is 'near'. */
  depth: 'near' | 'far'
  element: Element | null
}

/** Normalised flash curve (offset, level 0-1): two pulses, the second softer, then out. Same curve drives CSS opacity and weather.flash. */
const CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.12, 1],
  [0.35, 0.25],
  [0.55, 0.7],
  [1, 0],
]

function curveAt(t: number): number {
  for (let i = 1; i < CURVE.length; i++) {
    const [t1, v1] = CURVE[i]
    if (t <= t1) {
      const [t0, v0] = CURVE[i - 1]
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
    }
  }
  return 0
}

let allowed = false
let lastBoltAt = -Infinity
let lastFlashAt = -Infinity
let raf = 0
const listeners = new Set<(event: StrikeEvent) => void>()

/** Atmosphere turns strikes on only when motion is accepted (never under reduced motion). */
export function setStrikesAllowed(value: boolean) {
  allowed = value
}

export function onStrike(listener: (event: StrikeEvent) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const TEXT_FIELDS = 'input, textarea, select, [contenteditable="true"]'
/** Ask palette (aria-modal dialog), mobile sheet, open mega menu. */
const OVERLAYS = '[aria-modal="true"], html.sheet-open, .nav [aria-expanded="true"]'

function userIsBusy(): boolean {
  const active = document.activeElement
  if (active && active.matches(TEXT_FIELDS)) return true
  return document.querySelector(OVERLAYS) !== null
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const between = (min: number, max: number) => min + Math.random() * (max - min)

/** The 3D bolt's position on screen (written to --cone-x/--cone-y by ImmersiveCanvas), or null without WebGL. */
function coneTarget(): Point | null {
  const style = document.querySelector<HTMLElement>('.atmosphere')?.style
  const cx = parseFloat(style?.getPropertyValue('--cone-x') ?? '')
  const cy = parseFloat(style?.getPropertyValue('--cone-y') ?? '')
  if (!Number.isFinite(cx) || !Number.isFinite(cy)) return null
  const width = window.innerWidth
  const height = window.innerHeight
  return { x: clamp((cx / 100) * width, 8, width - 8), y: clamp((cy / 100) * height, 8, height - 8) }
}

let lastX = -1

/**
 * A free landing point for weather that is not answering a click: anywhere across the sky, never within 22% of the
 * viewport of the previous bolt, preferring the opposite half, so no two bolts in a row come from the same place.
 */
function skyTarget(): Point {
  const width = window.innerWidth
  const height = window.innerHeight
  const prevHalf = lastX < 0 ? 0 : lastX < width / 2 ? -1 : 1
  let x = width / 2
  for (let tries = 0; tries < 12; tries++) {
    const wantRight = prevHalf === 0 ? Math.random() < 0.5 : prevHalf < 0
    const frac = wantRight ? between(0.5, 0.92) : between(0.08, 0.5)
    x = frac * width
    if (lastX < 0 || Math.abs(x - lastX) > width * 0.22) break
  }
  lastX = x
  return { x, y: between(0.38, 0.88) * height }
}

/** What a strike falls on: the struck element's centre (its icon if it has one), the 3D bolt now and then in the storm, else open sky. */
function resolveTarget(element: Element | null, source: StrikeSource): Point {
  const width = window.innerWidth
  const height = window.innerHeight
  if (element) {
    const rect = (element.querySelector('svg') ?? element).getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      return { x: clamp(rect.left + rect.width / 2, 8, width - 8), y: clamp(rect.top + rect.height / 2, 8, height - 8) }
    }
  }
  const inStorm = weather.stormTarget >= STORM_LEVELS.heavy
  if (source !== 'ask' && inStorm && Math.random() < 0.2) {
    const cone = coneTarget()
    if (cone) {
      lastX = cone.x
      return cone
    }
  }
  return skyTarget()
}

/** Leaves the sky above-and-beside the landing point: a lean of up to ~20% of the viewport, less for a strike on the top bar. */
function resolveOrigin(target: Point): Point {
  const width = window.innerWidth
  const lean = target.y < 220 ? 90 : width * 0.4
  return { x: clamp(target.x + (Math.random() - 0.5) * lean, 0, width), y: -20 }
}

function playFlash(now: number, centre: Point) {
  const flashEl = document.querySelector<HTMLElement>('.atmosphere__flash')
  // Sheet lightning glows where the bolt is, not always at the 3D bolt.
  flashEl?.style.setProperty('--flash-x', `${((centre.x / window.innerWidth) * 100).toFixed(1)}%`)
  flashEl?.style.setProperty('--flash-y', `${((centre.y / window.innerHeight) * 100).toFixed(1)}%`)
  const keyframes = (base: number, span: number) =>
    CURVE.map(([offset, level]) => ({ offset, opacity: base + span * level }))
  flashEl?.animate(keyframes(0, FLASH_PEAK), { duration: STRIKE_MS, easing: 'linear' })
  document.querySelector('.atmosphere__cone')?.animate(keyframes(0.7, 0.3), { duration: STRIKE_MS, easing: 'linear' })
  cancelAnimationFrame(raf)
  const step = (time: number) => {
    const t = (time - now) / STRIKE_MS
    if (t >= 1) {
      weather.flash = 0
      return
    }
    weather.flash = curveAt(t)
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

/**
 * Try to strike. `element` is what the visitor clicked (the bolt lands on it); without one it lands on the 3D bolt.
 * Never throws, never blocks: callers do not wait for it.
 */
export function strike(source: StrikeSource, element: Element | null = null): { bolt: boolean; flash: boolean } {
  const none = { bolt: false, flash: false }
  if (!allowed || typeof document === 'undefined' || document.hidden) return none
  const now = performance.now()
  if (now - lastBoltAt < MIN_BOLT_GAP_MS) return none
  // Visitor-started strikes may happen while typing (the Ask submit); ones the page starts by itself never interrupt a task.
  if ((source === 'ambient' || source === 'arrival') && userIsBusy()) return none

  lastBoltAt = now
  const target = resolveTarget(element, source)
  const origin = resolveOrigin(target)
  const depth = element || Math.random() < 0.4 ? 'near' : 'far'
  const flash = now - lastFlashAt >= MIN_FLASH_GAP_MS
  if (flash) {
    lastFlashAt = now
    playFlash(now, { x: (origin.x + target.x) / 2, y: Math.max(0, (origin.y + target.y) / 2) })
  }
  const event: StrikeEvent = { source, flash, target, origin, depth, element }
  listeners.forEach((listener) => listener(event))
  return { bolt: true, flash }
}

const STRIKE_TARGET = '[data-strike]'

/** Delegated listeners: a bolt answers the visitor's main actions. Never preventDefault, never delays navigation. */
export function installStrikeTriggers() {
  const closest = (event: Event) => (event.target instanceof Element ? event.target.closest(STRIKE_TARGET) : null)
  const onDown = (event: PointerEvent) => {
    const el = closest(event)
    if (el) strike('action', el)
  }
  const onKey = (event: KeyboardEvent) => {
    const el = event.key === 'Enter' ? closest(event) : null
    if (el) strike('action', el)
  }
  const charge = (value: number) => (event: Event) => {
    if (closest(event)) weather.charge = value
  }
  const over = charge(1)
  const out = charge(0)
  document.addEventListener('pointerdown', onDown, { passive: true })
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerover', over, { passive: true })
  document.addEventListener('pointerout', out, { passive: true })
  document.addEventListener('focusin', over)
  document.addEventListener('focusout', out)
  return () => {
    document.removeEventListener('pointerdown', onDown)
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('pointerover', over)
    document.removeEventListener('pointerout', out)
    document.removeEventListener('focusin', over)
    document.removeEventListener('focusout', out)
    weather.charge = 0
  }
}

/** Ambient rhythm by storm: 4-7s in the hero/proof/manifesto, 7-11s medium, 12-18s light, none when calm. */
function ambientDelay(): number {
  const level = weather.stormTarget
  if (level >= STORM_LEVELS.heavy) return between(4000, 7000)
  if (level >= STORM_LEVELS.medium) return between(7000, 11000)
  return between(12000, 18000)
}

export function startAmbientStrikes() {
  let timer = 0
  const schedule = () => {
    timer = window.setTimeout(() => {
      if (weather.stormTarget > STORM_LEVELS.calm) strike('ambient')
      schedule()
    }, ambientDelay())
  }
  // Wait a beat before the first delay is drawn: the storm level of the section on screen is only known once the first
  // IntersectionObserver callback has run, and drawing it earlier would pick the slow "light" rhythm for the hero.
  const start = window.setTimeout(schedule, 1500)
  // Arrival strike: the first thing a visitor sees is the brand's own lightning (once per page load, no storage).
  const arrival = window.setTimeout(() => strike('arrival'), 700)
  return () => {
    window.clearTimeout(start)
    window.clearTimeout(timer)
    window.clearTimeout(arrival)
  }
}
