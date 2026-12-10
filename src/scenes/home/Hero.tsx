import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AisleFan } from '@/components/hero/AisleFan'
import { AisleLinks } from '@/components/hero/AisleLinks'
import { AskBar } from '@/components/marketplace/AskBar'
import { TrustStack } from '@/components/proof/TrustStack'
import { BoltFallback } from '@/components/immersive/BoltFallback'
import { Icon } from '@/components/Icon'
import { TRUST_LINE } from '@/content/clients'
import { primaryCta, site } from '@/content/site'
import type { Aisle } from '@/content/offerings'
import { whatsappUrl } from '@/lib/lead'
import { track } from '@/lib/track'
import './hero.css'

/**
 * Offer-first hero (v12). One H1 that says what a founder gets, one sentence on how, ONE filled button.
 * Transparent section (`data-3d="hero"`) so the persistent 3D bolt shows through.
 * All text is in the static HTML from first paint; motion only arms on the client.
 */
export function Hero() {
  const [hover, setHover] = useState<Aisle | null>(null)

  return (
    <section data-3d="hero" data-storm="full" data-beat="0" className="hero2 relative min-h-[100svh]" aria-label="BlizAd">
      <BoltFallback className="hero2__bolt" />
      <div className="hero2__inner">
        <div className="hero2__copy">
          <div className="hero2__top">
            <TrustStack label={TRUST_LINE} />
            {site.statusLine.confirmed && (
              <span className="inline-flex items-center gap-2 text-sm text-muted">
                <span className="hero2__dot" aria-hidden />
                {site.statusLine.value}
              </span>
            )}
          </div>

          <h1 className="hero2__title font-display font-bold">{site.hero.title}</h1>
          <p className="hero2__sub font-sans text-fg">{site.hero.sub}</p>

          <div className="hero2__cta">
            <Link to={primaryCta.to} className="btn btn--primary btn--large" data-cursor="Begin" data-strike>
              {primaryCta.label}
            </Link>
            <a
              href={whatsappUrl(`Hi ${site.name}, I'd like to talk about a project.`)}
              className="btn btn--quiet"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { cta_position: 'hero' })}
            >
              <Icon name="whatsapp" size={18} />
              WhatsApp us
            </a>
          </div>

          <div className="hero2__ask">
            <p className="mb-2 text-sm text-muted">{site.hero.askLabel}</p>
            <AskBar id="ask-hero" />
          </div>

          <AisleLinks hover={hover} onHover={setHover} />
        </div>

        <AisleFan aisle={hover} />
      </div>
    </section>
  )
}
