import { proofFigures, proofAttribution } from '@/content/proof'
import { CLIENTS } from '@/content/clients'
import './market.css'

/**
 * Static figures only — an animated count-up on a non-repeating total is theatre (DESIGN.md refusal M5).
 * v4: no visible Placeholder tag (owner decision); figures stay `confirmed: false` in proof.ts so
 * check-claims still lists them. Only the brand count gets avatars: tying specific brands to a spend
 * figure would be an invented claim.
 */
export function ProofNumbers() {
  return (
    <section className="proof2 container-x section-y" aria-label="Track record">
      <p className="eyebrow">01 — Track record</p>
      <dl className="proof2__grid">
        {proofFigures.map((f) => {
          const m = /^(.*?)(Cr\+|\+)$/.exec(f.value)
          const brands = f.icon === 'brands'
          return (
            <div key={f.label} className="proof2__cell">
              <dd className="proof2__value">
                {m ? m[1] : f.value}
                {m && <span className="text-accent-2">{m[2]}</span>}
              </dd>
              <dt className="proof2__label">{f.label}</dt>
              {brands && (
                <dd className="mt-4 flex -space-x-2" aria-label="Some of the brands">
                  {CLIENTS.slice(0, 6).map((c, i) => (
                    <img
                      key={c.id}
                      src={c.logo}
                      alt={c.name}
                      width={28}
                      height={28}
                      loading="lazy"
                      decoding="async"
                      className="relative size-7 rounded-full border-2 border-bg object-cover"
                      style={{ zIndex: 6 - i }}
                    />
                  ))}
                </dd>
              )}
            </div>
          )
        })}
      </dl>
      <p className="mt-6 max-w-[70ch] text-xs text-subtle">{proofAttribution}</p>
    </section>
  )
}
