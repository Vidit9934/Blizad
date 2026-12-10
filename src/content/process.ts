/**
 * Home "How it works". Copy unchanged from v10 (moved out of the component).
 * `clip` names the stock clip in /media/video (Pexels, illustration only: DESIGN.md "Stock footage").
 */
export interface ProcessStep {
  n: string
  title: string
  line: string
  /** Number colour when the step is active. One accent (DESIGN v14): cyan for every step. */
  color: string
  /** A stock clip in /media/video, or a picture built in code (`panel`). Exactly one of the two. */
  clip?: 'pick' | 'plan' | 'build'
  /** Round 3: Compound is a built glass chart (CompoundPanel), not footage. The flowers clip was deleted. */
  panel?: 'compound'
}

export const PROCESS = {
  title: 'From first message to',
  accent: 'momentum.',
}

export const PROCESS_STEPS: ProcessStep[] = [
  { n: '1', title: 'Pick', line: 'Browse the aisles or ask BlizAd. Choose one offering or a full stack.', color: 'var(--cyan)', clip: 'pick' },
  { n: '2', title: 'Plan', line: 'One strategist maps targets, timelines and budget across every aisle you picked.', color: 'var(--cyan)', clip: 'plan' },
  { n: '3', title: 'Build & launch', line: 'Campaigns, sites and tools go live, tracked from day one.', color: 'var(--cyan)', clip: 'build' },
  { n: '4', title: 'Compound', line: 'Weekly optimisation across marketing and tech, with one report.', color: 'var(--cyan)', panel: 'compound' },
]

/** Paths written by `npm run media:video`. */
export const clipSources = (clip: string) => ({
  webm: `/media/video/${clip}.webm`,
  mp4: `/media/video/${clip}.mp4`,
  poster: `/media/video/${clip}.webp`,
  duo: `/media/video/${clip}-duo.webp`,
})
