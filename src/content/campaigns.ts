/**
 * The marketing work gallery ("Campaigns we've run"). EXAMPLE SLOTS: replace headline/cta with the
 * ad exactly as it ran, add the real creative (media-src/campaigns → npm run media) and a confirmed
 * metric from the ad account report. Until a metric is confirmed the slide shows the ad headline,
 * never a number. Creatives need each client's OK.
 */
import type { Claim } from './site'

export interface Campaign {
  id: string
  /** Must match a CLIENTS name. */
  client: string
  clientLogo: string
  format: 'feed' | 'story' | 'search'
  /** 4:5 (feed) or 9:16 (story) real ad image. Absent → neutral panel. */
  creative?: string
  /** Ad copy as it ran. */
  headline: string
  /** "Shop now", "Book a visit". */
  cta: string
  /** e.g. { value: "3.1×", label: "return on ad spend" }. */
  metric: Claim<{ value: string; label: string }>
  /** Display URL for search ads. */
  url?: string
  /** true once headline/cta/creative are the ad exactly as it ran (with the client's OK). Until then: "Sample ad" tag. */
  confirmed: boolean
}

export const CAMPAIGNS: Campaign[] = [
  { id: 'kushwaha-leads', client: 'Kushwaha Homes', clientLogo: '/media/clients/kushwaha-homes.webp', format: 'feed',
    headline: 'Site visits open this weekend.', cta: 'Book a visit', confirmed: false,
    metric: { value: { value: '', label: 'Cost per qualified lead' }, confirmed: false } },
  { id: 'doz-dripz-drop', client: 'Doz Dripz', clientLogo: '/media/clients/doz-dripz.webp', format: 'story',
    headline: 'The new drop is live.', cta: 'Shop now', confirmed: false,
    metric: { value: { value: '', label: 'Return on ad spend' }, confirmed: false } },
  { id: 'migrato-search', client: 'Migrato', clientLogo: '/media/clients/migrato.webp', format: 'search',
    url: 'migrato.in', headline: 'Study abroad consultants', cta: 'Free profile evaluation. Talk to an advisor today.', confirmed: false,
    metric: { value: { value: '', label: 'Leads from search' }, confirmed: false } },
]

/** Channel chips under the gallery, linking into the Marketing aisle. */
export const CHANNELS = [
  { label: 'Meta', href: '/marketing#meta-ads' },
  { label: 'Google', href: '/marketing#google-ads' },
  { label: 'LinkedIn', href: '/marketing#linkedin-ads' },
  { label: 'SEO', href: '/marketing#seo-geo-aeo' },
] as const
