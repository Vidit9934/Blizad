import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { CLIENTS, type Client } from '@/content/clients'
import { cn } from '@/lib/cn'
import './proof.css'

const EASE = [0.22, 1, 0.36, 1] as const

function Row({ c, i, active, onEnter }: { c: Client; i: number; active: number | null; onEnter: () => void }) {
  const dim = active !== null && active !== i
  // unconfirmed sector/work are guesses: never rendered as fact (check-claims lists them)
  const sector = c.sector.confirmed ? c.sector.value : null
  const work = c.work.confirmed ? c.work.value : []
  const body = (
    <div className="grid grid-cols-12 items-center gap-4 py-5 lg:py-7">
      {/* avoid-ai-design-ignore: SD6 SD4m - roster index is a real ordered list */}
      <span className="col-span-2 font-mono text-xs text-subtle lg:col-span-1">{String(i + 1).padStart(2, '0')}</span>
      <span className="col-span-10 flex items-center gap-4 lg:col-span-6">
        <img src={c.logo} alt="" width={40} height={40} loading="lazy" decoding="async" className="roster-inline size-10 shrink-0 rounded-full border border-line object-cover" />
        {/* avoid-ai-design-ignore: SD4 - v4 brief: giant uppercase brand index (negative tracking) */}
        <span className="font-display text-[clamp(1.9rem,4.6vw,4.25rem)] font-semibold uppercase leading-[0.95] tracking-[-0.035em] text-fg transition-[translate] duration-500 ease-out-expo group-hover:translate-x-3">
          {c.name}
        </span>
      </span>
      <span className="col-span-12 text-sm text-muted lg:col-span-3 lg:pl-2">{sector}</span>
      <span className="col-span-12 flex flex-wrap gap-1.5 lg:col-span-2 lg:justify-end">
        {work.map((w) => (
          <span key={w} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
            {w}
          </span>
        ))}
      </span>
    </div>
  )
  return (
    <li onPointerEnter={onEnter} className="group border-b border-line transition-opacity duration-300" style={{ opacity: dim ? 0.3 : 1 }}>
      {c.href ? (
        <a href={c.href} target="_blank" rel="noopener noreferrer" data-cursor="View" className="block text-inherit no-underline outline-none focus-visible:bg-fg/5">
          {body}
        </a>
      ) : (
        body
      )}
    </li>
  )
}

/**
 * Giant typographic client index. Hovering a row dims the others and a 4:5 image follows the
 * cursor with spring lag + velocity tilt, opening with a clip-path reveal. The image is the
 * client's best creative (`cover`); until one exists it shows their avatar on a clean panel.
 * Touch / reduced motion: avatars sit inline in each row and nothing floats.
 */
export function ClientRoster() {
  const [active, setActive] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 })
  const rot = useSpring(0, { stiffness: 120, damping: 14 })

  const onMove = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    rot.set(Math.max(-8, Math.min(8, (e.clientX - r.left - x.get()) * 0.25))) // tilt with horizontal velocity
    x.set(e.clientX - r.left)
    y.set(e.clientY - r.top)
  }
  const c = active === null ? null : CLIENTS[active]

  return (
    <div ref={box} className="relative" onPointerMove={onMove} onPointerLeave={() => setActive(null)}>
      <ul role="list" className="border-t border-line">
        {CLIENTS.map((cl, i) => (
          <Row key={cl.id} c={cl} i={i} active={active} onEnter={() => setActive(i)} />
        ))}
      </ul>

      {/* the floating reveal: desktop, fine pointer, motion accepted */}
      <motion.div
        aria-hidden
        className="roster-float pointer-events-none absolute left-0 top-0 z-20 w-[280px]"
        style={{ x: sx, y: sy, rotate: rot, translateX: '-50%', translateY: '-50%' }}
      >
        <AnimatePresence mode="popLayout">
          {c && (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, scale: 0.8, clipPath: 'inset(50% 0% 50% 0% round 20px)' }}
              animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
              exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
              transition={{ duration: 0.55, ease: EASE }}
              className="relative overflow-hidden rounded-[20px] border border-line-strong bg-elev shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]"
            >
              {c.cover ? (
                <img src={c.cover} alt="" className="aspect-[4/5] w-full object-cover" />
              ) : (
                <div className={cn('grid aspect-[4/5] w-full place-items-center', c.logoOnDark ? 'bg-bg' : 'bg-fg')}>
                  <img src={c.logo} alt="" width={168} height={168} className="w-3/5 rounded-2xl object-contain" />
                </div>
              )}
              {c.result?.confirmed && (
                <p className="absolute inset-x-3 bottom-3 rounded-xl bg-bg/85 px-3 py-2 text-sm font-semibold text-spark">
                  {c.result.value}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
