import { useEffect, useRef } from 'react'
import { buildBolt } from './lightning'
import { BOLT_MS, onStrike, type StrikeEvent } from './strike'
import './lightning.css'

const SVG_NS = 'http://www.w3.org/2000/svg'
const MAX_LIVE_BOLTS = 2
const DRAW_MS = 110
const STRUCK_MS = 650

/** Three pulses (never more, see strike.ts): bright, dip, bright, dip, bright, out. `ceiling` scales the brightest point. */
const pulses = (ceiling: number): Keyframe[] => [
  { opacity: ceiling, offset: 0 },
  { opacity: ceiling, offset: 0.2 },
  { opacity: ceiling * 0.3, offset: 0.32 },
  { opacity: ceiling, offset: 0.44 },
  { opacity: ceiling * 0.45, offset: 0.58 },
  { opacity: ceiling * 0.95, offset: 0.7 },
  { opacity: 0, offset: 1 },
]

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const el = document.createElementNS(SVG_NS, tag)
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value))
  return el
}

/**
 * Halo + body + pale core, so the line reads as light, not as a stroke (no SVG filter: nothing here may blur).
 * Faint on purpose: this is weather behind the page. `far` bolts are distant (thin, dim, simple); `near` ones are a
 * little brighter. `ceiling` caps the whole group's opacity.
 */
const LOOKS = {
  far: {
    strokes: [
      { width: 5, color: '#00D9FF', opacity: 0.1 },
      { width: 1.2, color: '#00D9FF', opacity: 0.7 },
      { width: 0.6, color: '#EAFAFF', opacity: 0.9 },
    ],
    ceiling: 0.5,
    branches: [2, 3],
    skyGlow: 0.08,
  },
  // v14 (Blizzard concept): a wide soft cyan halo stands in for the concept's canvas shadowBlur (no filter here),
  // then the cyan body and a near-white core. Three branches, like the concept, so the bolt reads clean.
  near: {
    strokes: [
      { width: 16, color: '#00D9FF', opacity: 0.07 },
      { width: 5.5, color: '#00D9FF', opacity: 0.22 },
      { width: 2.2, color: '#7FE6F5', opacity: 0.8 },
      { width: 1.1, color: '#EAFAFF', opacity: 0.95 },
    ],
    ceiling: 0.95,
    branches: [3, 3],
    skyGlow: 0.16,
  },
} as const

/**
 * The visible lightning. One full-viewport SVG inside the Atmosphere stack, BEHIND all content, nav and icons. It subscribes
 * to strike events and draws imperatively (createElementNS + WAAPI): no React state, no re-render, every node
 * removed when its animation ends. Strikes are never enabled under reduced motion (strike.ts), so nothing draws there.
 */
export function LightningLayer() {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    let live = 0
    const struckTimers = new Set<number>()

    const draw = ({ target, origin, depth, element, source }: StrikeEvent) => {
      if (live >= MAX_LIVE_BOLTS) return
      live++
      const look = LOOKS[depth]
      // Near the top of the page (the nav logo) the bolt runs on down behind the content, like a real strike.
      const nearTop = target.y < 220
      const shape = buildBolt(origin, target, {
        overshoot: nearTop ? Math.min(300, window.innerHeight * 0.4) : 0,
        branches: look.branches,
      })

      const group = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      const paths = [shape.trunk, ...shape.branches]
      paths.forEach((d, index) => {
        const scale = index === 0 ? 1 : 0.5
        for (const stroke of look.strokes) {
          const path = svgEl('path', {
            d,
            pathLength: 1,
            'stroke-dasharray': 1,
            'stroke-dashoffset': 1,
            stroke: stroke.color,
            'stroke-width': stroke.width * scale,
            'stroke-opacity': stroke.opacity,
          })
          group.appendChild(path)
          path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
            duration: DRAW_MS,
            delay: index === 0 ? 0 : 35 + index * 8,
            easing: 'ease-out',
            fill: 'forwards',
          })
        }
      })
      svg.appendChild(group)

      const impact = svgEl('g', {})
      const sky = svgEl('circle', { cx: origin.x, cy: Math.max(0, origin.y + 40), r: 200, fill: 'url(#lightning-glow)', opacity: 0 })
      impact.appendChild(sky)
      sky.animate([{ opacity: 0 }, { opacity: look.skyGlow, offset: 0.25 }, { opacity: 0 }], { duration: 450 })
      if (depth === 'near') {
        const glow = svgEl('circle', { cx: target.x, cy: target.y, r: 60, fill: 'url(#lightning-glow)', opacity: 0 })
        impact.appendChild(glow)
        glow.animate([{ opacity: 0 }, { opacity: 0.22, offset: 0.2 }, { opacity: 0 }], { duration: 450, delay: DRAW_MS - 10 })
      }
      let ringRun: Animation | null = null
      if (source === 'action') {
        // Only a click gets a ring, and a small one: it must never reach the neighbouring icons.
        const ring = svgEl('circle', { cx: target.x, cy: target.y, r: 14, fill: 'none', stroke: '#00D9FF', 'stroke-width': 1.5, opacity: 0 })
        ring.style.transformBox = 'fill-box'
        ring.style.transformOrigin = 'center'
        impact.appendChild(ring)
        ringRun = ring.animate(
          [
            { opacity: 0.6, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(3)' },
          ],
          { duration: 480, delay: DRAW_MS - 10, easing: 'ease-out', fill: 'both' },
        )
      }
      svg.appendChild(impact)

      const done = () => {
        group.remove()
        impact.remove()
        live--
      }
      group.animate(pulses(look.ceiling), { duration: BOLT_MS, fill: 'forwards' }).finished.then(done, done)
      ringRun?.finished.catch(() => undefined)

      if (element) {
        element.classList.add('is-struck')
        const timer = window.setTimeout(() => {
          element.classList.remove('is-struck')
          struckTimers.delete(timer)
        }, STRUCK_MS)
        struckTimers.add(timer)
      }
    }

    const unsubscribe = onStrike(draw)
    return () => {
      unsubscribe()
      struckTimers.forEach((timer) => window.clearTimeout(timer))
      document.querySelectorAll('.is-struck').forEach((el) => el.classList.remove('is-struck'))
      while (svg.lastChild && svg.lastChild.nodeName !== 'defs') svg.removeChild(svg.lastChild)
    }
  }, [])

  return (
    <svg ref={ref} className="lightning" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lightning-glow">
          <stop offset="0" stopColor="#CFEFFF" stopOpacity="0.9" />
          <stop offset="0.4" stopColor="#00D9FF" stopOpacity="0.35" />
          <stop offset="1" stopColor="#00D9FF" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}
