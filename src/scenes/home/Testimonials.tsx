import { testimonials } from '@/content/testimonials'
import './market.css'

/**
 * Real words from real clients, or nothing. Renders only `confirmed` entries (name, role, quote); with none
 * confirmed it returns null, so no invented praise ever reaches a visitor. No avatars, no initials.
 */
export function Testimonials() {
  const real = testimonials.filter((t) => t.confirmed)
  if (real.length === 0) return null
  return (
    <section className="testimonials container-x section-y" aria-labelledby="testimonials-title">
      <h2 id="testimonials-title" className="display">
        In their words.
      </h2>
      <ul role="list" className="testimonials__grid">
        {real.map((t) => (
          <li key={`${t.name}-${t.role}`}>
            <figure className="testimonials__card glass">
              <blockquote className="testimonials__quote">{t.quote}</blockquote>
              <figcaption className="testimonials__by">
                <span className="font-semibold text-fg">{t.name}</span>
                <span className="text-muted">{t.role}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
