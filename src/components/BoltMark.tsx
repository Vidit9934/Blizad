import { useId } from 'react'

/**
 * The BlizAd mark: one even-odd shape, the C with the bolt cut out of it (brand kit 04 submark, as redrawn in the
 * 2026-11-29 audit). This constant is the ONLY copy of the shape in the app: favicon, OG card and icons are generated
 * from the same path (scripts/make-icons.mjs, scripts/make-og.mjs). When the official master SVG arrives, replace
 * MARK_PATH / MARK_VIEWBOX here and in public/favicon.svg, then run `npm run icons && npm run og`.
 */
export const MARK_VIEWBOX = '14 16 102 103'
export const MARK_PATH =
  'M49 20H104L75.5 60H112L73.5 115H44.5C28 115 18.5 102 18.5 88V49C18.5 32 32 20 49 20ZM52 35.3H74L46.8 75H84L65.2 101.8H51C42 101.8 33.7 94 33.7 85V54C33.7 44 42 35.3 52 35.3Z'

/**
 * Inline paths, not `<use href>` into a shared sprite (that pattern silently fails on some mobile WebKit builds).
 * `gradient` paints the Bolt Blue -> Bolt Cyan signature; without it the mark takes `currentColor`.
 * The gradient id comes from useId (stable between pre-render and hydration), so two marks never share one id.
 */
export function BoltIcon({ className, gradient = false }: { className?: string; gradient?: boolean }) {
  const gradientId = `mark-grad-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true" focusable="false">
      {gradient && (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0" stopColor="#0A7CFF" />
            <stop offset="1" stopColor="#00D9FF" />
          </linearGradient>
        </defs>
      )}
      <path d={MARK_PATH} fillRule="evenodd" fill={gradient ? `url(#${gradientId})` : 'currentColor'} />
    </svg>
  )
}
