import { site } from '@/content/site'
import { OFFERINGS } from '@/content/offerings'
import { builderEnabled } from '@/lib/builder'
import './market.css'

const builderUrl = (import.meta.env.VITE_BUILDER_URL as string | undefined) ?? '/website-builder'
const includes = (id: string) => OFFERINGS.find((o) => o.id === id)?.includes ?? []
const waitlist = (product: string) => `mailto:${site.email.value}?subject=${encodeURIComponent(`${product} waitlist`)}`

function Status({ live }: { live: boolean }) {
  return <span className={live ? 'tool-status tool-status--live' : 'tool-status'}>{live ? 'Live' : 'Coming soon'}</span>
}

/**
 * The three tools (round 3): every card says honestly whether it is live. The builder is live only when the page can
 * actually build (`builderEnabled`, the same check /website-builder uses); otherwise its CTA is the waitlist, never a
 * link to a "switching on soon" page. The "what you get" lists are each offering's `includes` (offerings.ts).
 * Phase 4: no longer its own home section; the marketplace shelf renders it as its Tools aisle (under All and Tools).
 */
export function ToolCards() {
  return (
    <div className="tools-block" aria-labelledby="tools-title" role="group" id="tools">
      <h3 id="tools-title" className="tools-block__title">
        Or use it yourself.
      </h3>

      <div className="tools-row">
        <article className="tool-card glass" id="website-builder">
          <Status live={builderEnabled} />
          <h3 className="display-sm">BlizAd Website Builder</h3>
          <p className="mt-3 text-muted">Describe your business in one sentence; get a studio-grade website, designed, written and animated.</p>
          <a
            href={builderEnabled ? builderUrl : waitlist('BlizAd Website Builder')}
            data-cursor="Open"
            className="no-underline mt-6 inline-flex h-12 items-center rounded-btn bg-accent px-6 font-medium text-accent-fg hover:brightness-110"
          >
            {builderEnabled ? 'Try the builder' : 'Join the waitlist'}
          </a>
        </article>

        <article className="tool-card glass" id="growth-audit">
          <Status live />
          <h3 className="display-sm">Growth Audit</h3>
          <p className="mt-3 text-muted">Paste your website. Get a clear list of what is costing you customers.</p>
          <ul className="tool-list" role="list" aria-label="What you get">
            {includes('growth-audit').map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <form method="get" action="/contact" className="askbar mt-6">
            <input type="hidden" name="type" value="audit" />
            <label htmlFor="audit-url" className="sr-only">
              Your website
            </label>
            <input
              id="audit-url"
              name="website"
              inputMode="url"
              placeholder="yourbusiness.com"
              className="ml-4 h-12 min-w-0 flex-1 bg-transparent font-sans text-sm text-fg placeholder:text-subtle"
            />
            <button type="submit" className="h-12 shrink-0 rounded-btn bg-accent px-5 text-sm font-medium text-accent-fg hover:brightness-110">
              Run audit
            </button>
          </form>
        </article>

        <article className="tool-card glass" id="blizad-hub">
          <Status live={false} />
          <h3 className="display-sm">BlizAd Hub</h3>
          <p className="mt-3 text-muted">Every lead, reply and follow-up in one place, built for how we already work with you.</p>
          <ol className="hub-steps mt-6" role="list">
            <li>Lead comes in</li>
            <li>Auto-reply</li>
            <li>Follow-up on time</li>
          </ol>
          <a href={waitlist('BlizAd Hub')} className="btn btn--glass no-underline mt-6">
            Join the waitlist
          </a>
        </article>
      </div>
    </div>
  )
}
