import { useEffect, useRef, useState } from 'react'
import { proofFigures, proofAttribution, proofEyebrow } from '@/content/proof'
import { CLIENTS } from '@/content/clients'
import { WALL_MEDIA } from '@/content/process'
import { useSceneReveals } from '@/motion/useSceneReveals'
import { useStillsOnly } from '@/motion/useStillsOnly'
import './market.css'

/**
 * v5 "control room": the four figures on a full-bleed band over the track-record wall (stock footage,
 * duotone baked in, illustration only). The video element only exists once the band is near the viewport
 * (so nothing is fetched earlier), plays while on screen and pauses off it. Stills only under reduced
 * motion, below 760px and during pre-render.
 *
 * Static figures only — an animated count-up on a non-repeating total is theatre (DESIGN.md refusal M5).
 * Figures stay `confirmed: false` in proof.ts so check-claims still lists them. Only the brand count gets
 * avatars: tying specific brands to a spend figure would be an invented claim.
 */
export function ProofNumbers() {
  const scope = useRef<HTMLElement>(null)
  const band = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const stills = useStillsOnly()
  const [near, setNear] = useState(false)
  useSceneReveals(scope)

  useEffect(() => {
    const el = band.current
    if (stills || !el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          video.current?.play().catch(() => {})
        } else video.current?.pause()
      },
      { rootMargin: '300px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [stills])

  return (
    <section ref={scope} className="proof2" aria-label="Track record">
      <div ref={band} className="proof2__band">
        <div className="proof2__media" aria-hidden data-parallax>
          {stills || !near ? (
            <img
              src={WALL_MEDIA.poster}
              srcSet={`${WALL_MEDIA.poster960} 960w, ${WALL_MEDIA.poster} 1920w`}
              sizes="100vw"
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : (
            <video ref={video} autoPlay muted loop playsInline preload="none" poster={WALL_MEDIA.poster} aria-hidden tabIndex={-1}>
              <source src={WALL_MEDIA.webm} type="video/webm" />
              <source src={WALL_MEDIA.mp4} type="video/mp4" />
            </video>
          )}
        </div>
        <div className="proof2__scrim" aria-hidden />
        <div className="proof2__inner container-x">
          <p className="eyebrow">{proofEyebrow}</p>
          <dl className="proof2__grid">
            {proofFigures.map((f) => {
              const m = /^(.*?)(Cr\+|\+)$/.exec(f.value)
              return (
                <div key={f.label} className="proof2__cell">
                  <dt className="proof2__label">{f.label}</dt>
                  <dd className="proof2__value">
                    {m ? m[1] : f.value}
                    {m && <span className="text-accent-2">{m[2]}</span>}
                  </dd>
                  {f.icon === 'brands' && (
                    <dd className="mt-2 flex -space-x-2" aria-label="Some of the brands">
                      {CLIENTS.slice(0, 6).map((c, i) => (
                        <img
                          key={c.id}
                          src={c.logo}
                          alt={c.name}
                          width={28}
                          height={28}
                          loading="lazy"
                          decoding="async"
                          className="relative size-7 rounded-full border-2 border-bg object-cover"
                          style={{ zIndex: 6 - i }}
                        />
                      ))}
                    </dd>
                  )}
                </div>
              )
            })}
          </dl>
        </div>
      </div>
      <p className="container-x mt-6 max-w-[70ch] text-xs text-subtle">{proofAttribution}</p>
    </section>
  )
}
