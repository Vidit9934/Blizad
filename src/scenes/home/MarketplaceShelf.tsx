import { useRef, useState } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { useSceneReveals } from '@/motion/useSceneReveals'
import { X, ArrowUpRight } from 'lucide-react'
import { TickGlyph } from '@/components/ui/Glyphs'
import { cn } from '@/lib/cn'
import { AISLES, GOALS, OFFERINGS, matchOfferings, type Aisle, type Goal, type Offering } from '@/content/offerings'
import { useMarketplace } from '@/components/marketplace/store'
import { OfferingCover } from '@/components/marketplace/OfferingCover'
import { ToolCards } from './ToolCards'
import './market.css'

const STATUS_LABEL = { live: 'Live', beta: 'Beta', soon: 'Coming soon' } as const

function OfferingCard({ o, suggested, dim }: { o: Offering; suggested: boolean; dim: boolean }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: dim ? 0.35 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      data-cursor="Open"
      className={cn(
        'shelf__card group relative flex flex-col rounded-card border bg-elev p-6 transition-[border-color] duration-300',
        suggested ? 'border-accent shadow-[0_0_0_1px_var(--accent)]' : 'border-line hover:border-line-strong',
      )}
    >
      <span className={cn('absolute inset-x-6 top-0 z-10 h-px', AISLES[o.aisle].stripe)} />
      {/* bleed via the wrapper's negative margins: cn() is plain clsx, so a width class here would tie with the cover's own w-full */}
      <div className="shelf__cover -mx-6 -mt-6 mb-6 overflow-hidden rounded-t-card">
        <OfferingCover o={o} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className={cn('font-mono text-xs uppercase tracking-widest', AISLES[o.aisle].text)}>{AISLES[o.aisle].label}</span>
        <span className="flex gap-2">
          {suggested && <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-fg">Suggested</span>}
          {o.status.confirmed && (
            <span
              className={cn(
                'rounded-full border px-2.5 py-1 font-mono text-[11px]',
                o.status.value === 'live' ? 'border-line text-muted' : 'border-cyan/40 text-cyan',
              )}
            >
              {STATUS_LABEL[o.status.value]}
            </span>
          )}
        </span>
      </div>
      <h3 className="shelf__name mt-5 font-display text-2xl font-semibold leading-tight tracking-tight">{o.name}</h3>
      <p className="mt-2 text-muted">{o.outcome}</p>
      <ul className="shelf__includes mb-6 mt-5 space-y-2 text-sm" role="list">
        {o.includes.map((x) => (
          <li key={x} className="flex gap-2.5">
            <TickGlyph className="mt-0.5 size-4 shrink-0 text-accent-2" />
            {x}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-5">
        <div className="font-mono text-sm">
          <p>{o.price?.confirmed ? o.price.value : 'Custom quote'}</p>
          {o.eta?.confirmed && <p className="text-subtle">{o.eta.value}</p>}
        </div>
        <a
          href={o.href}
          aria-label={`${o.name}: details`}
          className="grid size-11 place-items-center rounded-full border border-line transition-[rotate,background-color,border-color,color] duration-300 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg"
        >
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
    </motion.article>
  )
}

export function MarketplaceShelf() {
  const scope = useRef<HTMLElement>(null)
  useSceneReveals(scope) // runs the backdrop's data-parallax
  const { aisle, setAisle, query, setQuery, setPaletteOpen } = useMarketplace()
  const [goal, setGoal] = useState<Goal | 'all'>('all')
  const rail = useRef<HTMLDivElement>(null)
  const matched = query ? new Set(matchOfferings(query).map((o) => o.id)) : null
  // One screen (2026-12-15): every matching offering sits in one sideways row (no "Show all"); tools are cards in that
  // row under All. The Tools tab shows the ToolCards instead (status, audit form, waitlists), unless an Ask query is on.
  const list = OFFERINGS.filter((o) => (aisle === 'all' || o.aisle === aisle) && (goal === 'all' || o.goals.includes(goal)))
  const showTools = !query && aisle === 'tools'
  const tabs: (Aisle | 'all')[] = ['all', 'marketing', 'tech', 'tools']
  const slide = (d: 1 | -1) => {
    const el = rail.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    el.scrollBy({ left: d * (card.offsetWidth + 16), behavior: 'smooth' })
  }

  return (
    <section ref={scope} data-storm="medium" id="marketplace" className="marketplace-scene container-x section-y" aria-labelledby="shelf-title">
      <h2 id="shelf-title" className="display">
        Pick an aisle. Or pick a goal.
      </h2>
      <p className="shelf__intro mt-5 max-w-[52ch] text-[clamp(1rem,1.2vw,1.125rem)] text-muted">
        Every offering is a clear product: what you get, how long it takes, and what it costs. Mix aisles freely; it is one team behind all of them.
      </p>

      <LayoutGroup>
        <div className="shelf__filters flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div role="tablist" aria-label="Aisles" className="isolate flex w-full gap-1 rounded-full border border-line bg-elev p-1 md:w-fit md:flex-wrap">
            {tabs.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={aisle === t}
                onClick={() => {
                  setAisle(t)
                  rail.current?.scrollTo({ left: 0 })
                }}
                className={cn(
                  // phones: four tabs share one row (flex-1, tighter padding); the active tab is a soft tint, not a solid white blob
                  'relative flex items-center gap-2 rounded-full px-4 py-2.5 text-sm transition-colors max-md:flex-1 max-md:justify-center max-md:gap-1.5 max-md:px-2',
                  aisle === t ? 'text-bg max-md:text-fg' : 'text-muted hover:text-fg',
                )}
              >
                {aisle === t && <motion.span layoutId="aisle-pill" className="absolute inset-0 -z-10 rounded-full bg-fg max-md:bg-fg/15" />}
                {t !== 'all' && <span className={cn('size-1.5 rounded-full', AISLES[t].stripe)} />}
                {t === 'all' ? 'All' : AISLES[t].label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(GOALS) as Goal[]).map((g) => (
              <button
                key={g}
                onClick={() => {
                  setGoal(goal === g ? 'all' : g)
                  rail.current?.scrollTo({ left: 0 })
                }}
                aria-pressed={goal === g}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-sm transition-colors',
                  goal === g ? 'border-accent bg-accent text-accent-fg' : 'border-line text-muted hover:text-fg',
                )}
              >
                {GOALS[g]}
              </button>
            ))}
          </div>
        </div>
      </LayoutGroup>

      {query && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-card border border-accent/50 bg-accent/10 px-5 py-3 text-sm" role="status">
          <span>
            Suggested for <span className="font-medium">“{query}”</span>
          </span>
          <button onClick={() => setQuery('')} aria-label="Clear suggestion" className="grid size-8 place-items-center rounded-full hover:bg-fg/10">
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}

      {showTools ? (
        <ToolCards />
      ) : (
        list.length > 0 && (
          <div id="shelf-grid" ref={rail} className="shelf__rail" tabIndex={0} role="region" aria-label="Offerings">
            {/* initial={false}: the first cards render visible in the pre-rendered HTML (no opacity:0 until JS); later filter changes still animate */}
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((o) => (
                <OfferingCard key={o.id} o={o} suggested={!!matched?.has(o.id)} dim={!!matched && !matched.has(o.id)} />
              ))}
            </AnimatePresence>
          </div>
        )
      )}

      <div className="shelf__foot">
        <p className="text-muted">
          Can’t find it?{' '}
          <button onClick={() => setPaletteOpen(true)} className="underline underline-offset-4 hover:text-fg">
            Tell us what you need
          </button>
        </p>
        {!showTools && list.length > 1 && (
          <div className="shelf__arrows">
            <button type="button" aria-label="Previous offerings" aria-controls="shelf-grid" onClick={() => slide(-1)}>
              ←
            </button>
            <button type="button" aria-label="More offerings" aria-controls="shelf-grid" onClick={() => slide(1)}>
              →
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
