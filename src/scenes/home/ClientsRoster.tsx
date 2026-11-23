import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ClientRoster } from '@/components/proof/ClientRoster'
import { BackdropVideo } from '@/components/ui/BackdropVideo'
import { CLIENTS, ROSTER, ROSTER_MEDIA } from '@/content/clients'
import { useSceneReveals } from '@/motion/useSceneReveals'
import './market.css'

/** "Brands that moved with us." — the client roll call over a crowd backdrop (after Products we've engineered). */
export function ClientsRoster() {
  const scope = useRef<HTMLElement>(null)
  useSceneReveals(scope)
  return (
    <section ref={scope} className="roster2" aria-labelledby="roster-title">
      <BackdropVideo media={ROSTER_MEDIA} trigger={scope} className="roster2__media" />
      <div className="roster2__scrim" aria-hidden />
      <div className="roster2__inner container-x section-y">
        <p className="eyebrow">{ROSTER.eyebrow}</p>
        <h2 id="roster-title" className="display mt-4" data-reveal="lines">
          {ROSTER.title}
        </h2>
        <p className="mt-6 mb-12 max-w-[60ch] text-muted">{ROSTER.lead}</p>
        <ClientRoster />
        <div className="roster2__foot">
          <p className="font-mono text-xs text-muted">{ROSTER.shown(CLIENTS.length)}</p>
          <Link to={ROSTER.link.to} data-cursor="Open" className="roster2__link">
            {ROSTER.link.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
