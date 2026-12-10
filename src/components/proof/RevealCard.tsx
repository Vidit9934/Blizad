import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import type { Client } from '@/content/clients'
import { cn } from '@/lib/cn'
import './proof.css'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Cursor-following reveal for hover lists (extracted from the v4 roster, behaviour unchanged):
 * spring lag + horizontal-velocity tilt. Attach `box` + `onMove` + `onLeave` to the list wrapper,
 * call `setActive(i)` from each item and `focusAt(i, el)` on keyboard focus (parks the card beside the item).
 */
export function useRevealCard() {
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
  const focusAt = (i: number, el: HTMLElement) => {
    const r = box.current?.getBoundingClientRect()
    const t = el.getBoundingClientRect()
    if (r) {
      rot.set(0)
      x.set(Math.min(t.right - r.left + 160, r.width - 140))
      y.set(t.top - r.top + t.height / 2)
    }
    setActive(i)
  }
  return { active, setActive, focusAt, box, onMove, onLeave: () => setActive(null), style: { x: sx, y: sy, rotate: rot } }
}

/** The floating 4:5 card. Shown only on wide screens with a fine pointer and motion accepted (proof.css). */
export function RevealCard({ client: c, style }: { client: Client | null; style: ReturnType<typeof useRevealCard>['style'] }) {
  return (
    <motion.div
      aria-hidden
      className="reveal-float pointer-events-none absolute left-0 top-0 z-20 w-[280px]"
      style={{ ...style, translateX: '-50%', translateY: '-50%' }}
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
              <img src={c.cover} width={800} height={1000} alt="" className="aspect-[4/5] w-full object-cover" />
            ) : (
              <div className={cn('grid aspect-[4/5] w-full place-items-center', c.logoOnDark ? 'bg-bg' : 'bg-fg')}>
                <img src={c.logo} alt="" width={168} height={168} className="w-3/5 rounded-2xl object-contain" />
              </div>
            )}
            {c.result?.confirmed && (
              <p className="absolute inset-x-3 bottom-3 rounded-xl bg-bg/85 px-3 py-2 text-sm font-semibold text-cyan">{c.result.value}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
