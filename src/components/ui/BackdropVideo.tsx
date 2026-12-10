import { useEffect, useRef, useState, type RefObject } from 'react'
import { useStillsOnly } from '@/motion/useStillsOnly'

export interface BackdropMedia {
  webm: string
  mp4: string
  poster: string
  poster960: string
}

/**
 * A full-bleed looping backdrop (stock footage, duotone baked in, illustration only). The <video> only exists once
 * `trigger` is near the viewport (nothing is fetched earlier); it plays while on screen and pauses off it.
 * Stills only under reduced motion, below 760px, with Save-Data and during pre-render.
 * Moving layer: transform only (data-parallax), never a filter or blend mode (DESIGN.md).
 */
export function BackdropVideo({ media, className, trigger }: { media: BackdropMedia; className?: string; trigger: RefObject<HTMLElement | null> }) {
  const video = useRef<HTMLVideoElement>(null)
  const stills = useStillsOnly()
  const [near, setNear] = useState(false)

  useEffect(() => {
    const el = trigger.current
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
  }, [stills, trigger])

  return (
    <div className={className} aria-hidden data-parallax>
      {stills || !near ? (
        <img src={media.poster} srcSet={`${media.poster960} 960w, ${media.poster} 1600w`} sizes="100vw" width={1600} height={900} alt="" loading="lazy" decoding="async" />
      ) : (
        <video ref={video} autoPlay muted loop playsInline preload="none" poster={media.poster} aria-hidden tabIndex={-1}>
          <source src={media.webm} type="video/webm" />
          <source src={media.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  )
}
