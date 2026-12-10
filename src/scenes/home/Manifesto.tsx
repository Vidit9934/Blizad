import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { site } from '@/content/site'
import './market.css'

/** Words of the problem line; every word inside *...* is cyan (the page's one accent after the hero). */
const TEXT: { w: string; em?: boolean }[] = (() => {
  let em = false
  return site.problem.split(' ').map((raw) => {
    if (raw.startsWith('*')) em = true
    const word = { w: raw.replace(/\*/g, ''), em }
    if (raw.endsWith('*')) em = false
    return word
  })
})()

function Word({ w, em, p, range }: { w: string; em?: boolean; p: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(p, range, [0.6, 1])
  return (
    <motion.span style={{ opacity }} className={em ? 'text-cyan' : undefined}>
      {w}{' '}
    </motion.span>
  )
}

/** Full-bleed Blitz Blue "drop". WorldTint recolours the page; the bolt reassembles in the empty right column. */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.6'] })
  return (
    <section ref={ref} data-surface="accent" data-tint="#0B2552" data-3d="manifesto" data-storm="heavy" className="manifesto container-x" aria-labelledby="manifesto-title">
      <div className="manifesto__text">
        <h2 id="manifesto-title" className="sr-only">
          The problem BlizAd solves
        </h2>
        <p className="manifesto__body">
          {TEXT.map((t, i) => (
            <Word key={i} w={t.w} em={t.em} p={scrollYProgress} range={[i / TEXT.length, Math.min(1, (i + 4) / TEXT.length)]} />
          ))}
        </p>
      </div>
    </section>
  )
}
