import { useId } from 'react'
import './compound-panel.css'

/** Eight weekly readings, rising with small dips: a shape, not data. No numbers anywhere, so it never reads as a metric. */
const WEEKS = [0.2, 0.27, 0.24, 0.35, 0.42, 0.4, 0.58, 0.8]
const W = 400
const H = 300
const LEFT = 36
const RIGHT = 372
const TOP = 44
const BASE = 246
const STEP = (RIGHT - LEFT) / WEEKS.length
const BAR = 20
const top = (v: number) => BASE - v * (BASE - TOP)
const centre = (i: number) => LEFT + STEP * i + STEP / 2
const LINE = WEEKS.map((v, i) => `${i ? 'L' : 'M'}${centre(i).toFixed(1)} ${top(v).toFixed(1)}`).join(' ')

/**
 * "Compound" step picture (round 3, replaces the stock flowers clip): a frosted weekly chart whose bars rise and whose
 * cyan charge line draws across them each time the step becomes active. The finished chart is the markup, so SSR,
 * reduced motion and Pause storm (html.calm) all show it complete; motion is CSS only (compound-panel.css).
 */
export function CompoundPanel() {
  // the panel renders twice (desktop frame + mobile card): gradient ids must be unique, or the hidden copy's win
  const id = useId().replace(/:/g, '')
  return (
    <svg className="cpanel" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
      <defs>
        {/* var() only resolves in style, not in the stop-color attribute */}
        <linearGradient id={`${id}-line`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--ice-cyan)', stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: 'var(--cyan)' }} />
        </linearGradient>
        <linearGradient id={`${id}-bar`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--ice-cyan)', stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: 'var(--ice-cyan)', stopOpacity: 0.04 }} />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} className="cpanel__grid" x1={LEFT} x2={RIGHT} y1={top(f)} y2={top(f)} />
      ))}
      <line className="cpanel__base" x1={LEFT} x2={RIGHT} y1={BASE} y2={BASE} />
      {WEEKS.map((v, i) => (
        <rect
          key={i}
          className={i === WEEKS.length - 1 ? 'cpanel__bar cpanel__bar--now' : 'cpanel__bar'}
          fill={i === WEEKS.length - 1 ? undefined : `url(#${id}-bar)`}
          style={{ animationDelay: `${i * 60}ms` }}
          x={centre(i) - BAR / 2}
          y={top(v)}
          width={BAR}
          height={BASE - top(v)}
          rx={5}
        />
      ))}
      <path className="cpanel__line" d={LINE} pathLength={1} stroke={`url(#${id}-line)`} />
      {WEEKS.map((v, i) => (
        <circle key={i} className="cpanel__dot" style={{ animationDelay: `${300 + i * 90}ms` }} cx={centre(i)} cy={top(v)} r={i === WEEKS.length - 1 ? 5 : 3} />
      ))}
      <text className="cpanel__tick" x={centre(0)} y={BASE + 24} textAnchor="middle">
        Week 1
      </text>
      <text className="cpanel__tick" x={centre(WEEKS.length - 1)} y={BASE + 24} textAnchor="middle">
        Week 8
      </text>
    </svg>
  )
}
