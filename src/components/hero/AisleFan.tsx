import { useLayoutEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/cn'
import { AISLES, OFFERINGS, type Aisle } from '@/content/offerings'
import { OfferingCover } from '@/components/marketplace/OfferingCover'

const CARD_W = 212
const GAP = 16
const FAN_W = CARD_W * 3 + GAP * 2 // 668px: all three cards fully visible, side by side
const FAN_H = 304 // measured: tallest card (16:10 cover + 2-line title + 2-line outcome) + its drop
const EDGE = 24 // never closer than this to the viewport edge
const MIN_SCALE = 0.72 // smallest the fan may shrink to stay beside the word (cards stay readable)
const MIN_BELOW_SCALE = 0.6 // the below-right fallback may shrink further to stay inside the viewport
const TILT = [-3, 1.5, 4]
const DROP = [0, 18, 6]
const EASE = [0.22, 1, 0.36, 1] as const

type Place = { left: number; top: number; scale: number; mode: 'right' | 'below' }

/**
 * The three offering cards dealt out when an aisle word is hovered.
 * Placement is measured from the real DOM and always stays on the right-hand side of the hero:
 * 1. to the RIGHT of the word at full size (TECH, TOOLS), 2. to the right shrunk to ≥72% (MARKETING on wide
 * screens), 3. BELOW the word, right-aligned to the viewport edge, over the empty right half of the dimmed
 * rows, shrunk (≥60%) so it never leaves the viewport. Never above the word: that put it behind the nav.
 */
export function AisleFan({
  aisle,
  getWord,
  getBox,
}: {
  aisle: Aisle
  getWord: () => HTMLElement | null
  getBox: () => HTMLElement | null
}) {
  const [place, setPlace] = useState<Place | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const w = getWord()
      const b = getBox()
      if (!w || !b) return
      const wr = w.getBoundingClientRect()
      const br = b.getBoundingClientRect()
      const maxRight = window.innerWidth - EDGE
      const roomRight = maxRight - (wr.right + 40)
      const right = (scale: number) => {
        // centred on the word when the fan is shorter than it; otherwise its top edge sits on the word's top,
        // so a tall fan never climbs over the trust line above the headline. `top` is the pre-transform centre
        // line: translateY(-50%) moves by half the UNSCALED height (origin 0 0), the scale then shrinks from the top.
        const h = FAN_H * scale
        const visualTop = h > wr.height ? wr.top : wr.top + (wr.height - h) / 2
        setPlace({ mode: 'right', scale, left: wr.right - br.left + 40, top: visualTop - br.top + FAN_H / 2 })
      }
      if (roomRight >= FAN_W) right(1)
      else if (roomRight >= FAN_W * MIN_SCALE) right(roomRight / FAN_W)
      else {
        // below the word, right edge on the viewport edge (transform origin 100% 0 keeps it there when scaled)
        const roomDown = window.innerHeight - EDGE - (wr.bottom + 12)
        const scale = Math.max(MIN_BELOW_SCALE, Math.min(1, roomDown / FAN_H, (maxRight - EDGE) / FAN_W))
        setPlace({ mode: 'below', scale, left: maxRight - br.left - FAN_W, top: wr.bottom - br.top + 12 })
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [aisle, getWord, getBox])

  const items = OFFERINGS.filter((o) => o.aisle === aisle).slice(0, 3)
  if (!place) return null

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute z-30 hidden gap-4 font-sans font-normal normal-case leading-normal tracking-normal lg:flex',
      )}
      style={{
        left: place.left,
        top: place.top,
        width: FAN_W,
        transformOrigin: place.mode === 'right' ? '0 0' : '100% 0',
        transform: `${place.mode === 'right' ? 'translateY(-50%) ' : ''}scale(${place.scale})`,
      }}
    >
      {items.map((o, i) => (
        <motion.div
          key={o.id}
          initial={{ opacity: 0, x: -60 - i * (CARD_W / 2), y: 24, rotate: 0, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, y: DROP[i], rotate: TILT[i], scale: 1 }}
          exit={{ opacity: 0, y: DROP[i] + 14, scale: 0.97, transition: { duration: 0.18 } }}
          transition={{ duration: 0.6, ease: EASE, delay: i * 0.07 }}
          className="relative shrink-0 overflow-hidden rounded-card border border-line-strong bg-elev shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)]"
          style={{ width: CARD_W }}
        >
          <span className={cn('absolute inset-x-0 top-0 z-10 h-[2px]', AISLES[aisle].stripe)} />
          <OfferingCover o={o} eager />
          <div className="p-4">
            {/* avoid-ai-design-ignore: T5 - v4 brief card eyebrow */}
            <p className={cn('font-mono text-[11px] uppercase tracking-widest', AISLES[aisle].text)}>
              {AISLES[aisle].label} {String(i + 1).padStart(2, '0')}
            </p>
            <p className="mt-2 font-display text-lg font-semibold leading-tight tracking-tight text-fg">{o.name}</p>
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-muted">{o.outcome}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
