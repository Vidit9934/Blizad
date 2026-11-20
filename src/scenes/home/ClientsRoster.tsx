import { useRef } from 'react'
import { ClientRoster } from '@/components/proof/ClientRoster'
import { useSceneReveals } from '@/motion/useSceneReveals'
import './market.css'

/** "Brands that moved with us." — the signature client index (after Products we've engineered). */
export function ClientsRoster() {
  const scope = useRef<HTMLElement>(null)
  useSceneReveals(scope)
  return (
    <section ref={scope} className="roster2 container-x section-y" aria-labelledby="roster-title">
      <p className="eyebrow">07 — Clients</p>
      <h2 id="roster-title" className="display mt-4" data-reveal="lines">
        Brands that moved with us.
      </h2>
      <p className="mt-6 mb-12 max-w-[60ch] text-muted">
        From real estate and wellness to music and fashion: the teams that trusted the Blizad crew with their growth.
      </p>
      <ClientRoster />
    </section>
  )
}
