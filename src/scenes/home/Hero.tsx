import { Link } from 'react-router-dom'
import { AskBar } from '@/components/marketplace/AskBar'
import { HeroCore } from '@/components/hero/HeroCore'
import { Icon } from '@/components/Icon'
import { AccentText } from '@/components/ui/AccentText'
import { primaryCta, site } from '@/content/site'
import { whatsappUrl } from '@/lib/lead'
import { track } from '@/lib/track'
import './hero.css'

/**
 * Offer-first hero (v14 Blizzard). Left: a glass place pill, ONE H1 with one accent phrase, one sentence on how,
 * ONE filled button plus the glass WhatsApp, confirmed promises only, the Ask bar. Right: the tappable core.
 * All text is in the static HTML from first paint; the `thaw` load-in only runs when motion is accepted (CSS).
 */
export function Hero() {
  const promises = site.hero.meta.filter((item) => item.confirmed)

  return (
    <section data-storm="full" className="hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__copy">
          <span className="hero__pill glass thaw">
            <span className="hero__pulse" aria-hidden />
            <span className="label">{site.statusLine.confirmed ? site.statusLine.value : site.hero.label}</span>
          </span>

          <h1 id="hero-title" className="hero__title thaw thaw--1">
            <AccentText text={site.hero.title} />
          </h1>
          <p className="hero__sub thaw thaw--2">{site.hero.sub}</p>

          <div className="hero__ctas thaw thaw--3">
            <Link to={primaryCta.to} className="btn btn--primary btn--large" data-cursor="Begin" data-strike>
              {primaryCta.label}
            </Link>
            <a
              href={whatsappUrl(`Hi ${site.name}, I'd like to talk about a project.`)}
              className="btn btn--glass btn--large"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { cta_position: 'hero' })}
            >
              <Icon name="whatsapp" size={18} />
              Message on WhatsApp
            </a>
          </div>

          {promises.length > 0 && (
            <ul role="list" className="hero__promises thaw thaw--4">
              {promises.map((item) => (
                <li key={item.value}>{item.value}</li>
              ))}
            </ul>
          )}

          <div className="hero__ask thaw thaw--4">
            <p className="hero__ask-label">{site.hero.askLabel}</p>
            <AskBar id="ask-hero" />
          </div>
        </div>

        <div className="hero__core thaw thaw--2">
          <HeroCore />
        </div>
      </div>
    </section>
  )
}
