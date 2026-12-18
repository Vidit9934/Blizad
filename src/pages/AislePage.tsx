import { Link } from 'react-router-dom'
import { Seo, breadcrumbLd, faqLd } from '../components/Seo'
import { AISLES, OFFERINGS, type Aisle } from '../content/offerings'
import { pageCopy } from '../content/pageCopy'
import { StackScene } from '../scenes/home/StackScene'
import { PageHero, PageSection } from './PageHero'
import { PageProse } from './PageProse'
import './aisle.css'

/** Where each offering's long-form write-up already lives (kept so existing /services URLs stay useful). */
const DEEP_DIVE: Record<string, string> = {
  'meta-ads': '/services/meta-ads-lead-generation',
  'google-ads': '/services/google-ads',
  'linkedin-ads': '/services/linkedin-ads',
  social: '/services/social-media-marketing',
  'seo-geo-aeo': '/services/seo-geo-aeo',
  websites: '/services/web-development',
  'web-apps': '/services/web-development',
  'website-care': '/services/website-management',
  hosting: '/services/hosting',
}

export function AislePage({ aisle }: { aisle: Aisle }) {
  const copy = pageCopy[aisle]
  const path = `/${aisle}`
  const items = OFFERINGS.filter((o) => o.aisle === aisle)
  return (
    <>
      <Seo
        title={copy.seoTitle}
        description={copy.description}
        path={path}
        jsonLd={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: AISLES[aisle].label, path }]), faqLd(copy.faqs)]}
      />
      <PageHero title={copy.h1} line={copy.line} />
      <PageSection className="aisle-list">
        <div className="shell shell--wide">
          <ul role="list" className="aisle-rows">
            {items.map((o) => (
              <li key={o.id} id={o.id} className="aisle-row">
                <div>
                  <h2 className="aisle-row__name">{o.name}</h2>
                  <p className="aisle-row__outcome">{o.outcome}</p>
                </div>
                <ul role="list" className="aisle-row__incl">
                  {o.includes.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <div className="aisle-row__go">
                  {DEEP_DIVE[o.id] && (
                    <Link to={DEEP_DIVE[o.id]} className="text-link">
                      Read the detail
                    </Link>
                  )}
                  <Link to={`/contact?service=${encodeURIComponent(o.name)}`} className="text-link">
                    Start with this
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </PageSection>
      <PageProse copy={copy} />
      {/* The goal-to-stack builder lives with the tools now (it left the home page in v12). */}
      {aisle === 'tools' && <StackScene />}
    </>
  )
}
