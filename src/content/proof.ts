import type { IconName } from '../components/Icon'

export interface ProofFigure {
  value: string
  label: string
  /** Relative visual weight, so the strip is uneven by meaning (largest = biggest number). */
  weight: 1 | 2 | 3
  confirmed: boolean
  /** One real icon per figure — never a uniform chip. Required (Tech dashboard register, DESIGN.md). */
  icon: IconName
  /**
   * 0–1, an honest *relative weight* shown as a ring — not a fabricated trend.
   * These are cumulative totals with no real history, so this is not a time
   * series (see Sparkline.tsx's own note). Defaults to weight/3 when omitted.
   */
  trend?: number
  /** Shown as a glass reading beside the hero mark (v14). Two at most. */
  hero?: boolean
}

export const proofFigures: ProofFigure[] = [
  // Labels say whose figure it is (audit, Content QA): the founder's cumulative experience, not the company's.
  { value: '₹13 Cr+', label: 'Google Ads spend our founder has managed', weight: 3, confirmed: false, icon: 'spend', hero: true },
  { value: '₹5 Cr+', label: 'Meta Ads spend our founder has managed', weight: 2, confirmed: false, icon: 'trend-up' },
  { value: '50+', label: 'Brands worked with', weight: 2, confirmed: false, icon: 'brands', hero: true },
  { value: '₹1 Cr+', label: 'LinkedIn Ads spend our founder has managed', weight: 1, confirmed: false, icon: 'client' },
]

export const proofAttribution =
  'Figures reflect the founder’s cumulative experience across projects and engagements over seven years, not spend managed by BlizAd Digital Private Limited alone.'
