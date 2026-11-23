import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CampaignSlide } from '@/components/proof/AdFrames'
import { CAMPAIGNS, CHANNELS } from '@/content/campaigns'
import { MQ } from '@/motion/MotionProvider'
import { useSceneReveals } from '@/motion/useSceneReveals'
import '@/components/proof/proof.css'
import './market.css'

/**
 * "Campaigns we've run" — the Marketing twin of "Products we've engineered".
 * Pinned on wide motion-ok screens (same mechanism as Builds.tsx): vertical scroll travels the
 * track sideways. Narrow, touch or reduced motion: a native swipe row / vertical stack.
 */
export function Campaigns() {
  const scope = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  useSceneReveals(scope)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.cinematic, () => {
        const track = trackRef.current
        const section = scope.current
        if (!track || !section) return
        section.classList.add('campaigns--pinned')
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
        gsap.to(track, {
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
        return () => section.classList.remove('campaigns--pinned')
      })
    },
    { scope },
  )

  return (
    <section ref={scope} id="campaigns" className="campaigns section-y" aria-labelledby="campaigns-title" data-product-screen>
      <div className="container-x">
        <p className="eyebrow">02 — Campaigns</p>
        <h2 id="campaigns-title" className="display mt-4" data-reveal="lines">
          Campaigns we’ve run.
        </h2>
      </div>
      <div ref={trackRef} className="campaigns__track mt-8" role="list">
        {CAMPAIGNS.map((c, i) => (
          <div key={c.id} role="listitem">
            <CampaignSlide c={c} i={i} />
          </div>
        ))}
      </div>
      <div className="container-x mt-6 flex flex-wrap gap-2">
        {CHANNELS.map((ch) => (
          <a
            key={ch.label}
            href={ch.href}
            className="rounded-full border border-line px-4 py-2 text-sm text-muted no-underline transition-colors hover:border-line-strong hover:text-fg"
          >
            {ch.label}
          </a>
        ))}
      </div>
    </section>
  )
}
