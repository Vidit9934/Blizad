import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Icon } from '../../components/Icon'
import { AccentText } from '../../components/ui/AccentText'
import { builds, type Build } from '../../content/builds'
import { primaryCta, site } from '../../content/site'
import { useTilt } from '../../motion/pointer'
import { MQ } from '../../motion/MotionProvider'
import { useSceneReveals } from '../../motion/useSceneReveals'
import { track } from '../../lib/track'

/** Prev/next chevron (inline: the row's only icon, drawn to match the 1.75 stroke of the site's Icon set). */
function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 20 20" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === 'left' ? 'M12 5 L7 10 L12 15' : 'M8 5 L13 10 L8 15'} />
    </svg>
  )
}

/**
 * Proof of craft. Opens with the problem line, then the shipped products in a horizontal row.
 * Wide + motion-ok (MQ.cinematic): the scene is exactly one screen, pins, and vertical scroll slides the row left
 * (the home page's only pin). Otherwise: native x-scroll with proximity snap + prev/next for fine pointers.
 * Each real project sits on its own colour-field band (a palette tint, not a new hue).
 */
export function Builds() {
  const scope = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLOListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  useSceneReveals(scope)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.cinematic, () => {
        const section = scope.current
        const list = trackRef.current
        if (!section || !list) return
        section.classList.add('builds--pinned')
        // pinned: the row is max-content wide (CSS), so the travel is its overhang past the section
        const distance = () => Math.max(0, list.offsetWidth - section.clientWidth)
        const tween = gsap.to(list, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        // keyboard: tabbing into an off-screen card scrolls the page to where the row shows it (x maps 1:1 to scroll)
        const onFocus = (e: FocusEvent) => {
          const st = tween.scrollTrigger
          const card = (e.target as HTMLElement).closest<HTMLElement>('.build')
          if (!st || !card) return
          const first = list.firstElementChild as HTMLElement
          const x = gsap.utils.clamp(0, distance(), card.offsetLeft - first.offsetLeft)
          window.scrollTo({ top: st.start + x, behavior: 'auto' })
        }
        list.addEventListener('focusin', onFocus)
        return () => {
          list.removeEventListener('focusin', onFocus)
          section.classList.remove('builds--pinned')
        }
      })
    },
    { scope },
  )

  const readEdges = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    readEdges()
    el.addEventListener('scroll', readEdges, { passive: true })
    window.addEventListener('resize', readEdges)
    return () => {
      el.removeEventListener('scroll', readEdges)
      window.removeEventListener('resize', readEdges)
    }
  }, [readEdges])

  /** One card per press; instant under reduced motion. */
  const step = (dir: 1 | -1) => {
    const el = trackRef.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <section ref={scope} data-storm="heavy" id="builds" className="builds" aria-labelledby="builds-title" data-product-screen>
      <div className="builds__head shell">
        <p className="builds__problem">
          <AccentText text={site.problem} />
        </p>
        <div className="builds__title-row">
          <div>
            <h2 id="builds-title" className="display">
              Products we’ve engineered.
            </h2>
            <p className="builds__sub">Live platforms with real users, engineered by Vidit Vaibhav.</p>
          </div>
          <div className="builds__nav">
            <button type="button" className="builds__arrow" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous product" aria-controls="builds-track">
              <Chevron dir="left" />
            </button>
            <button type="button" className="builds__arrow" onClick={() => step(1)} disabled={edge.end} aria-label="Next product" aria-controls="builds-track">
              <Chevron dir="right" />
            </button>
          </div>
        </div>
      </div>
      <ol ref={trackRef} id="builds-track" className="builds__track" role="list">
        {builds.map((build, index) => (
          <BuildPanel key={build.id} build={build} index={index} />
        ))}
        <li className="build build--next">
          <p className="t-title">Your product, next.</p>
          <p className="t-small">From idea to launch, with marketing ready on day one.</p>
          <Link to={primaryCta.to} className="btn btn--primary btn--large" data-strike>
            {primaryCta.label}
          </Link>
        </li>
      </ol>
    </section>
  )
}

function BuildPanel({ build, index }: { build: Build; index: number }) {
  const frame = useRef<HTMLDivElement>(null)
  useTilt(frame, { maxDeg: 5 })
  const tint = (index % 3) + 1
  return (
    <li className={`build build--tint-${tint}`}>
      <div ref={frame} className="build__frame">
        {build.screenshot ? (
          <img
            src={build.screenshot}
            alt={`${build.name} home page`}
            width={1440}
            height={900}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            // a late image can change the row's width after the pin distance was measured
            onLoad={() => ScrollTrigger.refresh()}
          />
        ) : (
          <div className="build__fallback" aria-hidden="true">
            {build.name}
          </div>
        )}
        <div className="build__built">
          <p className="build__built-title">What we built</p>
          <ul role="list">
            {build.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {/* round 3: the category sits under the screenshot, never over the product's own headline */}
      <span className="build__category-chip">{build.category}</span>
      <div className="build__meta">
        <h3 className="build__name">{build.name}</h3>
        <a
          href={build.url}
          className="btn btn--quiet build__visit"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Visit"
          aria-label={`Visit ${build.name} site (opens in a new tab)`}
          onClick={() => track('case_study_view', { service_name: build.id })}
        >
          Visit site
          <Icon name="external" size={18} />
        </a>
      </div>
      <p className="build__line">{build.line}</p>
      <ul role="list" className="build__stack">
        {build.stack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
    </li>
  )
}
