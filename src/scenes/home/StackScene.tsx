import { useRef } from 'react'
import { StackBuilder } from '@/components/marketplace/StackBuilder'
import { useMarketplace } from '@/components/marketplace/store'
import { BackdropVideo } from '@/components/ui/BackdropVideo'
import { useSceneReveals } from '@/motion/useSceneReveals'
import './market.css'

/** Pexels stock (nodes linking into one structure), duotone baked in by `npm run media:video`. Illustration only. */
const NETWORK_MEDIA = {
  webm: '/media/video/network.webm',
  mp4: '/media/video/network.mp4',
  poster: '/media/video/network-poster.webp',
  poster960: '/media/video/network-poster-960.webp',
}

export function StackScene() {
  const scope = useRef<HTMLElement>(null)
  useSceneReveals(scope) // runs the backdrop's data-parallax
  const { setPaletteOpen } = useMarketplace()
  return (
    <section ref={scope} className="stack-scene container-x section-y" aria-labelledby="stack-title">
      <BackdropVideo media={NETWORK_MEDIA} trigger={scope} className="stack-scene__media" />
      <div className="stack-scene__scrim" aria-hidden />
      <p className="eyebrow">04 — Ask Blizad</p>
      <h2 id="stack-title" className="display mt-4">
        Tell us the goal. <span className="text-accent-2">We assemble the stack.</span>
      </h2>
      <div className="mt-12">
        <StackBuilder />
      </div>
      <button
        onClick={() => setPaletteOpen(true)}
        data-cursor="Ask"
        className="mt-10 inline-flex h-14 items-center rounded-btn bg-accent px-8 font-medium text-accent-fg transition hover:brightness-110"
      >
        Build my stack
      </button>
    </section>
  )
}
