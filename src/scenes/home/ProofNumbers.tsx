import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClientRoster } from '@/components/proof/ClientRoster'
import { proofFigures, proofAttribution } from '@/content/proof'
import { CLIENTS, ROSTER } from '@/content/clients'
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
    <section ref={scope} data-storm="heavy" className="proof2" aria-label="Track record">
      <div ref={band} className="proof2__band">
        <div className="proof2__media" aria-hidden data-parallax>
          {stills || !near ? (
            <img
              src={WALL_MEDIA.poster}
              srcSet={`${WALL_MEDIA.poster960} 960w, ${WALL_MEDIA.poster} 1920w`}
              sizes="100vw"
              width={1920}
              height={720}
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
          <dl className="proof2__grid">
            {proofFigures.map((f) => {
              return (
                <div key={f.label} className="proof2__cell">
                  <dt className="proof2__label">{f.label}</dt>
                  <dd className="proof2__value">
                    {f.value}
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>
      </div>
      <p className="container-x mt-6 max-w-[70ch] text-sm text-muted">{proofAttribution}</p>
      <div className="proof2__clients container-x">
        <div className="proof2__head">
          <h2 id="roster-title" className="display-sm" data-reveal="lines">
            {ROSTER.title}
          </h2>
          <div className="proof2__meta">
            <p className="font-mono text-xs text-muted">{ROSTER.shown(CLIENTS.length)}</p>
            <Link to={ROSTER.link.to} data-cursor="Open" className="proof2__link">
              {ROSTER.link.label}
            </Link>
          </div>
        </div>
        <ClientRoster />
      </div>
    </section>
  )
}
