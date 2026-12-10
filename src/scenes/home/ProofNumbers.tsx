import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ClientRoster } from '@/components/proof/ClientRoster'
import { proofFigures, proofAttribution } from '@/content/proof'
import { CLIENTS, ROSTER } from '@/content/clients'
import { useSceneReveals } from '@/motion/useSceneReveals'
import './market.css'

/**
 * Round 3: the figures are equal glass cards on plain navy (snow is the only texture: the track-record wall video is
 * gone). Number first, Inter label under it. Every number appears once per screen: the two `hero: true` figures
 * already sit under the hero core from 561px up, so here they show only on phones (where the core hides them),
 * which makes a 2x2 grid there and a row of two above it.
 *
 * Static figures only — an animated count-up on a non-repeating total is theatre (DESIGN.md refusal M5).
 * Figures stay `confirmed: false` in proof.ts so check-claims still lists them. Only the brand count gets
 * avatars: tying specific brands to a spend figure would be an invented claim.
 */
export function ProofNumbers() {
  const scope = useRef<HTMLElement>(null)
  useSceneReveals(scope)

  return (
    <section ref={scope} data-storm="heavy" className="proof2" aria-label="Track record">
      <div className="proof2__band container-x">
        {/* <dt> stays first in the markup (valid <dl>); CSS shows the value above it */}
        <dl className="proof2__grid">
          {proofFigures.map((f) => (
            <div key={f.label} className={f.hero ? 'proof2__cell proof2__cell--hero glass' : 'proof2__cell glass'}>
              <dt className="proof2__label">{f.label}</dt>
              <dd className="proof2__value">{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="proof2__note">{proofAttribution}</p>
      </div>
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
