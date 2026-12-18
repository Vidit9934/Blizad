import type { MouseEvent as ReactMouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Seo, breadcrumbLd, faqLd } from '../components/Seo'
import { pageCopy } from '../content/pageCopy'
import { serviceGroups, servicesInGroup } from '../content/services'
import { PageHero, PageSection } from './PageHero'
import { PageProse } from './PageProse'

/** Positions the hover-preview card at the pointer via CSS custom properties — a style-only
 * event handler, never a render-time DOM read, so it stays safe under Node prerendering. */
function trackPointer(event: ReactMouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--px', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--py', `${event.clientY - rect.top}px`)
}

export function Component() {
  const copy = pageCopy.services
  let ordinal = 0
  return (
    <>
      <Seo
        title={copy.seoTitle}
        description={copy.description}
        path="/services"
        jsonLd={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]), faqLd(copy.faqs)]}
      />
      <PageHero title={copy.h1} line={copy.line} />
      {serviceGroups.map((group) => (
        <PageSection key={group.id} id={group.id} className="group-block" labelledBy={`group-${group.id}`}>
          <div className="shell shell--wide">
            <div className="group-block__head">
              <h2 id={`group-${group.id}`} className="group-block__word">
                {group.door}
              </h2>
              <p className="t-lead">
                <strong>{group.name}.</strong> {group.line}
              </p>
            </div>
            <ul role="list" className="service-rows">
              {servicesInGroup(group.id).map((service) => {
                ordinal += 1
                return (
                  <li key={service.slug} className="service-row" onMouseMove={trackPointer}>
                    <Link to={`/services/${service.slug}`} data-cursor="Open">
                      <span className="service-row__num">{String(ordinal).padStart(2, '0')}</span>
                      <span className="service-row__name">{service.name}</span>
                      <span className="service-row__line">{service.line}</span>
                      <Icon name="go" size={22} />
                    </Link>
                    <div className="service-row__preview" aria-hidden="true">
                      <Icon name={group.id} size={26} />
                      <span>{service.line}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </PageSection>
      ))}
      <PageProse copy={copy} />
    </>
  )
}
