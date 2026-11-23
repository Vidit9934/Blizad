/**
 * Brands from blizad.in ("Brands we are working with" + /portfolio.html). Avatars are the
 * square images from that site, optimised into /media/clients by `npm run media`.
 * Names and hrefs are copied from blizad.in. Sector, work, `featured` and results are
 * guesses: they carry `confirmed: false` and are listed by check-claims on every build.
 */
import type { Aisle } from './offerings'
import type { Claim } from './site'

export interface Client {
  id: string
  name: string
  /** As linked on blizad.in. "" = no link yet: rendered as plain text. */
  href: string
  /** Square avatar, /media/clients/<id>.webp (256×256). */
  logo: string
  /** true = the artwork already reads on a dark background. */
  logoOnDark: boolean
  sector: Claim<string>
  /** What Blizad did, e.g. ["Meta Ads", "Website"]. */
  work: Claim<string[]>
  aisles: Aisle[]
  /** 4:5 hero image of the work (ad creative, site, shoot). Needs the client's OK. */
  cover?: string
  /** One line, e.g. "3.1× ROAS in 60 days". Shown only when confirmed. */
  result?: Claim<string>
  /** Shown in the hero trust stack. */
  featured?: boolean
}

const tbc = <T,>(value: T): Claim<T> => ({ value, confirmed: false })
const IG = (handle: string) => `https://www.instagram.com/${handle}/`
const logo = (id: string) => `/media/clients/${id}.webp`

export const CLIENTS: Client[] = [
  { id: 'flp-india', name: 'FLP India', href: IG('flpindia'), logo: logo('flp-india'), logoOnDark: false,
    sector: tbc('Wellness'), work: tbc(['Meta Ads']), aisles: ['marketing'], featured: true },
  { id: 'vestige', name: 'Vestige', href: IG('vestige_official'), logo: logo('vestige'), logoOnDark: false,
    sector: tbc('Wellness'), work: tbc(['Social']), aisles: ['marketing'], featured: true },
  { id: 'kushwaha-homes', name: 'Kushwaha Homes', href: IG('kushwaha_homes_official'), logo: logo('kushwaha-homes'), logoOnDark: false,
    sector: tbc('Real estate'), work: tbc(['Lead generation']), aisles: ['marketing'], featured: true },
  { id: 'connectx', name: 'ConnectX Events', href: IG('connectx_events'), logo: logo('connectx'), logoOnDark: true,
    sector: tbc('Events'), work: tbc(['Social']), aisles: ['marketing'] },
  { id: 'doz-dripz', name: 'Doz Dripz', href: IG('doz.dripz'), logo: logo('doz-dripz'), logoOnDark: true,
    sector: tbc('Fashion'), work: tbc(['Meta Ads']), aisles: ['marketing'], featured: true },
  { id: 'harmonica', name: 'Harmonica Studios', href: IG('theharmonicastudios'), logo: logo('harmonica'), logoOnDark: false,
    sector: tbc('Music'), work: tbc(['Branding']), aisles: ['marketing'] },
  { id: 'kmf-media', name: 'KMF Media', href: IG('kmfmedia.in'), logo: logo('kmf-media'), logoOnDark: true,
    sector: tbc('Media'), work: tbc(['Partner']), aisles: ['marketing'] },
  { id: 'enabled-tech', name: 'Enabled Technologies', href: 'https://enabledtechinfo.com/', logo: logo('enabled-tech'), logoOnDark: true,
    sector: tbc('Technology'), work: tbc(['Website']), aisles: ['tech'] },
  { id: 'tunefry', name: 'TuneFry', href: IG('tunefry'), logo: logo('tunefry'), logoOnDark: true,
    sector: tbc('Music distribution'), work: tbc(['Platform', 'Growth']), aisles: ['tech', 'marketing'], featured: true },
  { id: 'harmoniq', name: 'Harmoniq Studioz', href: IG('harmoniq.studioz'), logo: logo('harmoniq'), logoOnDark: true,
    sector: tbc('Music'), work: tbc(['Social']), aisles: ['marketing'] },
  // not linked on blizad.in: ask the team for the URL
  { id: 'migrato', name: 'Migrato', href: '', logo: logo('migrato'), logoOnDark: false,
    sector: tbc('Immigration'), work: tbc(['Google Ads']), aisles: ['marketing'] },
  // link on blizad.in is "#": ask the team for the URL
  { id: 'brusio-rebelle', name: 'Brusio Rebelle', href: '', logo: logo('brusio-rebelle'), logoOnDark: true,
    sector: tbc('Fashion'), work: tbc(['Branding']), aisles: ['marketing'] },
]

export const FEATURED = CLIENTS.filter((c) => c.featured).slice(0, 5)

/** Home "roll call" scene copy. The count is the length of the list shown, never a claim (no "50+" here). */
export const ROSTER = {
  eyebrow: '07 — Clients',
  title: 'Brands that moved with us.',
  lead: 'From real estate and wellness to music and fashion: the teams that trusted the Blizad crew with their growth.',
  shown: (n: number) => `${n} brands shown`,
  link: { label: 'See the work', to: '/work' },
}

/** Roll-call backdrop: Pexels stock (a concert crowd raising phones), duotone baked in. Illustration only. */
export const ROSTER_MEDIA = {
  webm: '/media/video/crowd.webm',
  mp4: '/media/video/crowd.mp4',
  poster: '/media/video/crowd-poster.webp',
  poster960: '/media/video/crowd-poster-960.webp',
}
