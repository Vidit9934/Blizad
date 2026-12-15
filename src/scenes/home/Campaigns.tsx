import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AdScreen, ClientAvatar, Phone, describe } from '@/components/proof/AdFrames'
import { PlaceholderTag } from '@/components/PlaceholderTag'
import { CAMPAIGNS, CHANNELS } from '@/content/campaigns'
import { useMediaQuery } from '@/motion/useStillsOnly'
import { MQ } from '@/motion/MotionProvider'
import { useSceneReveals } from '@/motion/useSceneReveals'
import '@/components/proof/proof.css'
import './market.css'

const N = CAMPAIGNS.length

/**
 * "How we'd advertise you." while any campaign is unconfirmed, "Campaigns we've run." once all are real.
 * A story reel: one upright phone plays the ads one at a time (feed post, story, mobile search) with story
 * bars on top; a list beside it names each campaign (client, channel, goal, line) and jumps to it.
 *
 * Timing is CSS: the active bar fills over 5s (`reel-fill`) and its `animationend` advances the reel, so
 * pausing is just `animation-play-state` (keyboard focus inside the reel, `html.calm`, the pause button, and
 * off-screen via `data-run`). Reduced motion: no fill animation, so no auto-advance; taps, arrows and the
 * list still work. The first ad and every campaign's text are in the server HTML (AnimatePresence
 * initial={false}: no inline opacity:0). framer owns the slide transition; nothing here uses GSAP.
 */
export function Campaigns() {
  const scope = useRef<HTMLElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  useSceneReveals(scope)
  const reduced = useMediaQuery(MQ.reduced)
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)

  // run the bar only while the reel is on screen
  useEffect(() => {
    const el = reel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /** Jump to one ad (list). */
  const go = (next: number) => {
    setDir(next > i ? 1 : -1)
    setI(next)
  }
  /** Step from whatever is current (taps, arrows, the bar's animationend): functional, so a late event never uses a stale index. */
  const step = (d: 1 | -1) => {
    setDir(d)
    setI((p) => (p + d + N) % N)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      step(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1)
    }
  }

  const c = CAMPAIGNS[i]
  const unconfirmed = CAMPAIGNS.some((x) => !x.confirmed)
  const slide = reduced ? 0 : 1

  return (
    <section ref={scope} data-storm="medium" id="campaigns" className="campaigns section-y" aria-labelledby="campaigns-title" data-product-screen>
      <div className="container-x flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 id="campaigns-title" className="display" data-reveal="lines">
          {unconfirmed ? 'How we’d advertise you.' : 'Campaigns we’ve run.'}
        </h2>
        {unconfirmed && <PlaceholderTag label="Sample creatives" visitorFacing />}
      </div>

      <div
        ref={reel}
        className="reel container-x"
        data-run={(inView && !paused) || undefined}
        role="region"
        aria-roledescription="carousel"
        aria-label="Sample ads"
        onKeyDown={onKey}
      >
        <div className="reel__side">
          <ol className="reel__list">
            {CAMPAIGNS.map((x, k) => (
              <li key={x.id}>
                <button
                  type="button"
                  className="reel__item"
                  aria-current={k === i || undefined}
                  aria-controls="reel-screen"
                  onClick={() => go(k)}
                >
                  <ClientAvatar c={x} className="reel__avatar" />
                  <span className="reel__text">
                    <span className="reel__client">{x.client}</span>
                    <span className="reel__meta">
                      {x.channel} · {x.goal}
                    </span>
                    <span className="reel__line">“{x.headline}”</span>
                    {x.metric.confirmed && (
                      <span className="reel__metric">
                        {x.metric.value.value} <span className="text-muted">{x.metric.value.label}</span>
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="reel__foot">
            <button type="button" className="reel__pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                {paused ? <path d="M3 1.5v11l9-5.5z" fill="currentColor" /> : <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" />}
              </svg>
              {paused ? 'Play ads' : 'Pause ads'}
            </button>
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
        </div>

        <div className="reel__stage">
          <Phone className="reel__phone">
            <div id="reel-screen" className="absolute inset-0" aria-live={paused ? 'polite' : 'off'}>
              <AnimatePresence initial={false} mode="popLayout" custom={dir}>
                <motion.div
                  key={c.id}
                  className="absolute inset-0"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${N}: ${describe(c)}`}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ x: `${d * 30 * slide}%`, opacity: 0 }),
                    center: { x: '0%', opacity: 1 },
                    exit: (d: number) => ({ x: `${d * -30 * slide}%`, opacity: 0 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduced ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <AdScreen c={c} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* story bars: past ads full, the active one fills over 5s (CSS), later ones empty */}
            <div className="reel__bars" aria-hidden>
              {CAMPAIGNS.map((x, k) => (
                <span key={x.id} className="reel__bar">
                  <span
                    key={k === i ? `${x.id}-${i}` : x.id}
                    className={k === i ? 'reel__fill reel__fill--active' : k < i ? 'reel__fill reel__fill--done' : 'reel__fill'}
                    onAnimationEnd={k === i ? () => step(1) : undefined}
                  />
                </span>
              ))}
            </div>

            {/* tap zones, as in a story viewer */}
            <button type="button" className="reel__tap reel__tap--prev" aria-label="Previous ad" onClick={() => step(-1)} />
            <button type="button" className="reel__tap reel__tap--next" aria-label="Next ad" onClick={() => step(1)} />
          </Phone>
        </div>
      </div>
    </section>
  )
}
