import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/cn'
import { AISLES, OFFERINGS, type Aisle } from '@/content/offerings'
import { builds } from '@/content/builds'
import { OfferingCover } from '@/components/marketplace/OfferingCover'

const TILT = [-3, 1.5, 4]
const DROP = [0, 18, 6]
const EASE = [0.22, 1, 0.36, 1] as const

interface FanCard {
  id: string
  cover: ReactNode
  eyebrow: string
  eyebrowClass: string
  stripe: string
  name: string
}

/** Resting state: the three live builds (real screenshots from public/builds). */
const BUILD_CARDS: FanCard[] = builds.map((b) => ({
  id: b.id,
  cover: (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-elev-2" aria-hidden>
      {b.screenshot && (
        <img src={b.screenshot} alt="" width={640} height={400} loading="eager" decoding="async" className="size-full object-cover object-top" />
      )}
    </div>
  ),
  eyebrow: 'Live',
  eyebrowClass: 'text-cyan',
  stripe: 'bg-cyan',
  name: b.name,
}))

function aisleCards(aisle: Aisle): FanCard[] {
  return OFFERINGS.filter((o) => o.aisle === aisle)
    .slice(0, 3)
    .map((o, i) => ({
      id: o.id,
      cover: <OfferingCover o={o} eager />,
      eyebrow: `${AISLES[aisle].label} ${String(i + 1).padStart(2, '0')}`,
      eyebrowClass: AISLES[aisle].text,
      stripe: AISLES[aisle].stripe,
      name: o.name,
    }))
}

/**
 * Hero fan, right column, decorative (`aria-hidden`; the same content is down the page).
 * At rest it shows the three live builds, the proof of craft. Hovering an aisle link swaps in that aisle's
 * offerings. Pure CSS placement (`.hero2__fan`), so there is nothing to measure and nothing to hydrate-mismatch.
 */
export function AisleFan({ aisle }: { aisle: Aisle | null }) {
  const cards = aisle ? aisleCards(aisle) : BUILD_CARDS
  return (
    <div aria-hidden className="hero2__fan">
      <AnimatePresence mode="wait">
        <motion.div key={aisle ?? 'builds'} className="hero2__fan-row" exit={{ transition: { duration: 0.18 } }}>
          {cards.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -40, y: 24, rotate: 0, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, y: DROP[i], rotate: TILT[i], scale: 1 }}
              exit={{ opacity: 0, y: DROP[i] + 14, scale: 0.97, transition: { duration: 0.18 } }}
              transition={{ duration: 0.6, ease: EASE, delay: i * 0.07 }}
              className="hero2__card relative overflow-hidden rounded-card border border-line-strong bg-elev shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)]"
            >
              <span className={cn('absolute inset-x-0 top-0 z-10 h-[2px]', c.stripe)} />
              {c.cover}
              <div className="p-4">
                {/* avoid-ai-design-ignore: T5 - v4 brief card eyebrow */}
                <p className={cn('font-mono text-[11px] uppercase tracking-widest', c.eyebrowClass)}>{c.eyebrow}</p>
                <p className="mt-2 font-display text-lg font-semibold leading-tight tracking-tight text-fg">{c.name}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
