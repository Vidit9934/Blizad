import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { LaptopDevice, PhoneDevice, TabletDevice, describe } from '@/components/proof/AdFrames'
import { PlaceholderTag } from '@/components/PlaceholderTag'
import { CAMPAIGNS, CHANNELS, type Campaign } from '@/content/campaigns'
import { useMediaQuery, useStillsOnly } from '@/motion/useStillsOnly'
import { MQ } from '@/motion/MotionProvider'
import { useSceneReveals } from '@/motion/useSceneReveals'
import '@/components/proof/proof.css'
import './market.css'

const feed = CAMPAIGNS.find((c) => c.format === 'feed')
const story = CAMPAIGNS.find((c) => c.format === 'story')
const search = CAMPAIGNS.find((c) => c.format === 'search')

/** Where each device sits on the desk (desktop ≥1024; % of the stage) and how far it travels with depth. */
type Slot = 'tablet' | 'laptop' | 'feed' | 'story'
const DEPTH: Record<Slot, number> = { tablet: 0.45, laptop: 0.7, feed: 1.15, story: 1.3 }

function Device({ slot, c, label, children, px, py, scroll, active, setActive }: {
  slot: Slot
  c: Campaign
  label: string
  children: ReactNode
  px: MotionValue<number>
  py: MotionValue<number>
  scroll: MotionValue<number>
  active: Slot | null
  setActive: (s: Slot | null) => void
}) {
  const d = DEPTH[slot]
  // pointer depth (±14px × depth) plus scroll depth (±50px × depth); transform only
  const x = useTransform(px, (v) => v * 14 * d)
  const y = useTransform([py, scroll] as MotionValue<number>[], ([p, s]: number[]) => p * 10 * d + (0.5 - s) * 100 * d)
  return (
    <motion.figure
      className={`desk__item desk__item--${slot}`}
      style={{ x, y }}
      data-active={active === slot || undefined}
      data-dim={(active !== null && active !== slot) || undefined}
      onPointerEnter={() => setActive(slot)}
      onPointerLeave={() => setActive(null)}
    >
      <div className="desk__tilt">{children}</div>
      <figcaption className="desk__label">
        <span className="visually-hidden">{describe(c, label)}</span>
        <span aria-hidden>
          {c.client} <span className="text-subtle">/</span> {label}
        </span>
        {c.metric.confirmed && (
          <span className="desk__metric">
            {c.metric.value.value} <span className="text-muted">{c.metric.value.label}</span>
          </span>
        )}
      </figcaption>
    </motion.figure>
  )
}

/**
 * "How we'd advertise you." while any campaign is unconfirmed, "Campaigns we've run." once all are real: one desk of devices instead of a sideways slide row (no pin: DESIGN.md allows one,
 * Builds). Laptop = the search ad, tablet = the landing page the feed ad leads to, two phones = Meta feed
 * and story. Words live inside the devices; outside them only the title and one "Sample ads" tag while any
 * campaign is unconfirmed. Desktop: depth on pointer and scroll (framer, transform only), hover brings a
 * device forward and names it. Touch, reduced motion and narrow screens: a static grid.
 */
export function Campaigns() {
  const scope = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  useSceneReveals(scope)
  const stills = useStillsOnly()
  const fine = useMediaQuery(MQ.pointer)
  const [active, setActive] = useState<Slot | null>(null)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const px = useSpring(rawX, { stiffness: 90, damping: 18, mass: 0.6 })
  const py = useSpring(rawY, { stiffness: 90, damping: 18, mass: 0.6 })
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] })
  const still = useMotionValue(0.5)
  const scroll = stills ? still : scrollYProgress

  const onMove = (e: PointerEvent) => {
    if (!fine || stills) return
    const r = stage.current?.getBoundingClientRect()
    if (!r) return
    rawX.set(((e.clientX - r.left) / r.width) * 2 - 1)
    rawY.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const onLeave = () => {
    rawX.set(0)
    rawY.set(0)
    setActive(null)
  }
  const shared = { px, py, scroll, active, setActive }
  const unconfirmed = CAMPAIGNS.some((c) => !c.confirmed)

  return (
    <section ref={scope} data-storm="medium" id="campaigns" className="campaigns section-y" aria-labelledby="campaigns-title" data-product-screen>
      <div className="container-x flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id="campaigns-title" className="display" data-reveal="lines">
            {unconfirmed ? 'How we’d advertise you.' : 'Campaigns we’ve run.'}
          </h2>
        </div>
        {unconfirmed && <PlaceholderTag label="Sample creatives" visitorFacing />}
      </div>

      <div ref={stage} className="desk container-x" data-live={(!stills && fine) || undefined} onPointerMove={onMove} onPointerLeave={onLeave}>
        {feed && (
          <Device slot="tablet" c={feed} label="Landing page" {...shared}>
            <TabletDevice c={feed} />
          </Device>
        )}
        {search && (
          <Device slot="laptop" c={search} label="Google search" {...shared}>
            <LaptopDevice c={search} />
          </Device>
        )}
        {feed && (
          <Device slot="feed" c={feed} label="Meta feed" {...shared}>
            <PhoneDevice c={feed} />
          </Device>
        )}
        {story && (
          <Device slot="story" c={story} label="Instagram story" {...shared}>
            <PhoneDevice c={story} />
          </Device>
        )}
      </div>

      <div className="container-x flex flex-wrap gap-2">
        {CHANNELS.map((ch) => (
          <a
            key={ch.label}
            href={ch.href}
            className="campaigns__channel rounded-full border border-line px-4 py-2 text-sm text-muted no-underline transition-colors hover:border-line-strong hover:text-fg"
          >
            {ch.label}
          </a>
        ))}
      </div>
    </section>
  )
}
