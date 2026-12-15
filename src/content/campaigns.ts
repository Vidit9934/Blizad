/**
 * The marketing work gallery ("How we'd advertise you" until confirmed, then "Campaigns we've run"). EXAMPLE SLOTS: replace headline/cta with the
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
  /** Where it ran, shown in the reel list: "Meta feed", "Instagram story", "Google search". */
  channel: string
  /** What it was for, shown in the reel list: "Site-visit leads". */
  goal: string
  /** 4:5 (feed) or 9:16 (story) ad image, `/media/campaigns/<name>` without the `-720.webp` suffix. Absent → neutral panel. */
  creative?: string
  /** CSS object-position for the creative when a device crops it (e.g. the tablet's 16:10 hero). Default centre. */
  focus?: string
  /** Search ads: up to 3 image-extension thumbnails (same path form as `creative`). */
  thumbs?: string[]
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

/*
 * Sample creatives: Pexels stock (Pexels licence; Vestige = pexels.com/photo/4051758), chosen with no
 * faces and no brand marks, so no person or brand appears to endorse anyone. They stay behind the "Sample creatives" tag until the client's real creative replaces
 * them: drop it in media-src/campaigns/<same name>.jpg and run npm run media.
 * Reel order = this order (feed, story, search).
 */
const c = (name: string) => `/media/campaigns/${name}`

export const CAMPAIGNS: Campaign[] = [
  { id: 'kushwaha-leads', client: 'Kushwaha Homes', clientLogo: '/media/clients/kushwaha-homes.webp', format: 'feed',
    channel: 'Meta feed', goal: 'Site-visit leads',
    creative: c('kushwaha-leads'), focus: '28% 62%', // the lit entrance and lawn, not the roofline and sky
    headline: 'Site visits open this weekend.', cta: 'Book a visit', confirmed: false,
    metric: { value: { value: '', label: 'Cost per qualified lead' }, confirmed: false } },
  { id: 'vestige-wellness', client: 'Vestige', clientLogo: '/media/clients/vestige.webp', format: 'story',
    channel: 'Instagram story', goal: 'Product sales',
    creative: c('vestige-wellness'), focus: '40% 50%', // the glass and mint, in the window-blind light
    headline: 'Feel the difference, every day.', cta: 'Shop now', confirmed: false,
    metric: { value: { value: '', label: 'Return on ad spend' }, confirmed: false } },
  { id: 'migrato-search', client: 'Migrato', clientLogo: '/media/clients/migrato.webp', format: 'search',
    channel: 'Google search', goal: 'Counselling enquiries',
    thumbs: [c('migrato-map'), c('migrato-flight'), c('migrato-grad')],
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
