import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PROCESS, PROCESS_STEPS, clipSources, type ProcessStep } from '@/content/process'
import { useMediaQuery, useStillsOnly } from '@/motion/useStillsOnly'
import './market.css'

const DESKTOP = '(min-width: 1024px)'
const pad = (n: string) => n.padStart(2, '0')

/** Start a clip from 0; the colour layer fades in over the duotone poster once frames are flowing. */
function start(v: HTMLVideoElement | null | undefined) {
  if (!v) return
  v.currentTime = 0
  v.play().catch(() => {})
}
/** Pause, rewind and drop back to the duotone poster. */
function stop(v: HTMLVideoElement | null | undefined) {
  if (!v) return
  v.pause()
  if (v.readyState) v.currentTime = 0 // never touch an untouched preload="none" clip
  delete v.dataset.on
}

/** Poster (duotone, always) + colour clip (only when video is allowed). Illustration only: aria-hidden. */
function Media({ step, video, setRef }: { step: ProcessStep; video: boolean; setRef?: (v: HTMLVideoElement | null) => void }) {
  const src = clipSources(step.clip)
  return (
    <>
      <img src={src.duo} alt="" loading="lazy" decoding="async" width={960} height={540} />
      {video && (
        <video
          ref={setRef}
          muted
          loop
          playsInline
          preload="none"
          poster={src.poster}
          aria-hidden
          tabIndex={-1}
          onPlaying={(e) => (e.currentTarget.dataset.on = '')}
        >
          <source src={src.webm} type="video/webm" />
          <source src={src.mp4} type="video/mp4" />
        </video>
      )}
    </>
  )
}

/**
 * The 4 steps with one live picture. Desktop (≥1024): a CSS-sticky 4:3 frame (no GSAP pin) shows the active
 * step's clip; active = hovered/focused step, else the step nearest the viewport centre. Below 1024: a 16:10
 * card under each step, playing at ≥60% in view, one at a time. Reduced motion / static tier / pre-render:
 * duotone posters only and no <video> in the DOM. Copy unchanged (src/content/process.ts).
 */
export function HowItWorks() {
  const stills = useStillsOnly()
  const desktop = useMediaQuery(DESKTOP)
  const [scrolled, setScrolled] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [playing, setPlaying] = useState<number | null>(null) // mobile cards
  const active = hovered ?? scrolled

  const section = useRef<HTMLElement>(null)
  const steps = useRef<(HTMLLIElement | null)[]>([])
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const frameVideos = useRef<(HTMLVideoElement | null)[]>([])
  const cardVideos = useRef<(HTMLVideoElement | null)[]>([])
  const progress = useRef<HTMLSpanElement>(null)
  const [inView, setInView] = useState(false)

  // scroll-driven active step: a thin band at the viewport centre; of the steps crossing it, the nearest centre wins
  useEffect(() => {
    if (!desktop) return
    const crossing = new Set<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? crossing.add(e.target) : crossing.delete(e.target)))
        if (!crossing.size) return
        const mid = window.innerHeight / 2
        let best = -1
        let dist = Infinity
        crossing.forEach((el) => {
          const r = el.getBoundingClientRect()
          const d = Math.abs(r.top + r.height / 2 - mid)
          if (d < dist) [dist, best] = [d, steps.current.indexOf(el as HTMLLIElement)]
        })
        if (best >= 0) setScrolled(best)
      },
      { rootMargin: '-40% 0px -40% 0px' },
    )
    steps.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [desktop])

  // play only while the section is on screen
  useEffect(() => {
    const el = section.current
    if (stills || !el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [stills])

  // desktop frame: incoming clip plays from 0, every other clip pauses and rewinds
  useEffect(() => {
    if (stills || !desktop) return
    frameVideos.current.forEach((v, i) => (i === active && inView ? start(v) : stop(v)))
  }, [active, inView, desktop, stills])

  // progress line follows the active clip's currentTime (transform only), only while something plays
  useEffect(() => {
    const bar = progress.current
    const v = frameVideos.current[active]
    if (!bar) return
    bar.style.transform = 'scaleX(0)'
    if (stills || !desktop || !inView || !v) return
    let raf = 0
    const tick = () => {
      if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, inView, desktop, stills])

  // mobile cards: play the card that is ≥60% in view; only one at a time
  useEffect(() => {
    if (stills || desktop) return
    const ratios = new Map<number, number>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => ratios.set(cards.current.indexOf(e.target as HTMLDivElement), e.intersectionRatio))
        let best: number | null = null
        ratios.forEach((r, i) => {
          if (r >= 0.6 && (best === null || r > (ratios.get(best) ?? 0))) best = i
        })
        setPlaying(best)
      },
      { threshold: [0, 0.6, 0.8, 1] },
    )
    cards.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [stills, desktop])
  useEffect(() => {
    if (stills || desktop) return
    cardVideos.current.forEach((v, i) => (i === playing ? start(v) : stop(v)))
  }, [playing, stills, desktop])

  const current = PROCESS_STEPS[active]
  return (
    <section ref={section} className="how container-x section-y" aria-labelledby="how-title">
      <p className="eyebrow">{PROCESS.eyebrow}</p>
      {/* avoid-ai-design-ignore: SD5 - brief-mandated accent phrase, owner-approved v10 */}
      <h2 id="how-title" className="display mt-4">
        {PROCESS.title} <span className="text-accent-2">{PROCESS.accent}</span>
      </h2>
      <div className="how__body">
        <ol className="how__list" role="list" data-live={desktop || undefined} onPointerLeave={() => setHovered(null)}>
          {PROCESS_STEPS.map((s, i) => (
            <li
              key={s.n}
              ref={(el) => {
                steps.current[i] = el
              }}
              className="how__step"
              data-active={i === active || undefined}
              onPointerEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
            >
              <span className="how__n" style={{ '--n-color': s.color } as CSSProperties}>
                {s.n}
              </span>
              <div>
                <h3 className="display-sm">{s.title}</h3>
                <p className="mt-3 max-w-[44ch] text-muted">{s.line}</p>
                <div
                  ref={(el) => {
                    cards.current[i] = el
                  }}
                  className="how__card how-media"
                  aria-hidden
                >
                  <div className="how-media__layer">
                    <Media
                      step={s}
                      video={!stills && !desktop}
                      setRef={(v) => {
                        cardVideos.current[i] = v
                      }}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="how__frame how-media" aria-hidden>
          {PROCESS_STEPS.map((s, i) => (
            <div key={s.clip} className="how-media__layer" data-active={i === active || undefined}>
              <Media
                step={s}
                video={!stills && desktop}
                setRef={(v) => {
                  frameVideos.current[i] = v
                }}
              />
            </div>
          ))}
          <span className="how-media__caption">
            {pad(current.n)} {current.title}
          </span>
          <span ref={progress} className="how-media__progress" />
        </div>
      </div>
    </section>
  )
}
