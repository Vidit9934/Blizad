/**
 * Business facts and contact details. Anything not yet verified by the owners
 * carries `confirmed: false` and renders a visible Placeholder tag.
 * `scripts/check-claims.mjs` lists every unconfirmed item on each build.
 */
export interface Claim<T> {
  value: T
  confirmed: boolean
}

export const site = {
  name: 'BlizAd',
  legalName: { value: 'Blizad Digital Private Limited', confirmed: false } as Claim<string>,
  parentCompany: { value: 'KMF Media Private Limited', confirmed: false } as Claim<string>,
  tagline: 'Built for momentum.',
  /** Home hero (v12): the offer, in plain words. The tagline lives in the footer only. */
  hero: {
    title: 'Turn ad spend into customers.',
    sub: 'Meta, Google and LinkedIn ads, the website they land on and the tools that follow up, run by one Raipur team.',
    askLabel: 'Not sure? Ask BlizAd',
  },
  /** The problem, in one breath. *Asterisks* mark the one cyan phrase on the page after the hero. */
  problem:
    "Most businesses juggle an ad agency, a dev shop, a host and five tools that don't talk. *Every handover leaks money.*",
  /** Low-pressure line above the footer buttons. */
  closingLine: "Let's see if this makes sense for your business.",
  /** Hero status line. Renders only once the owners confirm they are taking projects. */
  statusLine: { value: 'Taking projects for December', confirmed: false } as Claim<string>,
  city: 'Raipur',
  region: 'Chhattisgarh',
  country: 'India',
  url: { value: import.meta.env.VITE_SITE_URL ?? 'https://www.blizad.com', confirmed: false } as Claim<string>,
  email: { value: 'hello@blizad.in', confirmed: false } as Claim<string>,
  /** International format, digits only — used to build wa.me links. */
  whatsapp: { value: '910000000000', confirmed: false } as Claim<string>,
  phoneDisplay: { value: '+91 00000 00000', confirmed: false } as Claim<string>,
  /** Profile URLs for JSON-LD `sameAs` (Instagram, LinkedIn). Emitted only once the owners confirm them. */
  social: { value: [] as string[], confirmed: false } as Claim<string[]>,
  description:
    'BlizAd is a Raipur-based growth company. One team runs performance marketing, SEO, GEO and AEO, full-stack development and hosting for ambitious businesses across India.',
} as const

export const primaryCta = { label: 'Start a project', to: '/contact' } as const
