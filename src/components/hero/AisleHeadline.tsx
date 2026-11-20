import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/cn'
import { AISLES, AISLE_ORDER, type Aisle } from '@/content/offerings'
import { useMarketplace } from '@/components/marketplace/store'
import { story } from '@/components/immersive/story'
import { AisleFan } from './AisleFan'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * MARKETING. / TECH. / TOOLS. — the h1. Text is in the server HTML at its final position;
 * the rise-from-mask entrance only runs on the client once `ready`.
 * v4: ONE AisleFan for the whole headline, rendered outside the overflow-hidden <a> and the
 * w-fit <span>, placed by measuring the hovered word (see AisleFan).
 */
export function AisleHeadline({ ready = true }: { ready?: boolean }) {
  // Server HTML (and no-JS / reduced motion) shows the final state; the mask entrance arms only after hydration.
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setArmed(true)
  }, [])
  const shown = !armed || ready
  const [hover, setHoverState] = useState<Aisle | null>(null)
  const setHover = (a: Aisle | null) => {
    setHoverState(a)
    story.hoverAisle = a // also tints the 3D bolt and makes it step back
  }
  const { goToAisle } = useMarketplace()
  const h1 = useRef<HTMLHeadingElement>(null)
  const words = useRef<Record<Aisle, HTMLAnchorElement | null>>({ marketing: null, tech: null, tools: null })
  const getBox = useCallback(() => h1.current, [])
  const getWord = useCallback(() => (hover ? words.current[hover] : null), [hover])

  return (
    <h1
      ref={h1}
      className="relative font-display font-bold uppercase leading-[0.84] tracking-[-0.045em]"
      aria-label="Marketing, tech and tools. Built for momentum."
    >
      {AISLE_ORDER.map((aisle, i) => (
        <span key={aisle} className="relative block w-fit" aria-hidden>
          <a
            ref={(el) => {
              words.current[aisle] = el
            }}
            href="/#marketplace"
            onClick={(e) => {
              e.preventDefault()
              goToAisle(aisle)
            }}
            onMouseEnter={() => setHover(aisle)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(aisle)}
            onBlur={() => setHover(null)}
            data-cursor="Explore"
            className={cn(
              'electric block overflow-hidden pb-[0.06em] text-[clamp(2.5rem,13.2vw,8rem)] outline-none transition-opacity duration-500 lg:text-[clamp(5rem,min(13.5vw,19vh),15rem)]',
              hover && hover !== aisle && 'opacity-20',
            )}
          >
            <motion.span
              className="inline-block"
              initial={false}
              animate={{ y: shown ? '0%' : '105%' }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.1 + i * 0.12 }}
            >
              {AISLES[aisle].label}
              <motion.span
                className={AISLES[aisle].text}
                initial={false}
                animate={armed && ready ? { opacity: [0, 1, 0.2, 1] } : { opacity: 1 }}
                transition={{ delay: 1.1 + i * 0.12, duration: 0.4, times: [0, 0.3, 0.6, 1] }}
              >
                .
              </motion.span>
            </motion.span>
          </a>
        </span>
      ))}
      <AnimatePresence>{hover && <AisleFan key={hover} aisle={hover} getWord={getWord} getBox={getBox} />}</AnimatePresence>
    </h1>
  )
}
