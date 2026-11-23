/**
 * Home "How it works". Copy unchanged from v10 (moved out of the component).
 * `clip` names the stock clip in /media/video (Pexels, illustration only: DESIGN.md "Stock footage").
 */
export interface ProcessStep {
  n: string
  title: string
  line: string
  /** Number colour when the step is active (aisle colour code). */
  color: string
  clip: 'pick' | 'plan' | 'build' | 'compound'
}

export const PROCESS = {
  eyebrow: '08 — How it works',
  title: 'From first message to',
  accent: 'momentum.',
}

export const PROCESS_STEPS: ProcessStep[] = [
  { n: '1', title: 'Pick', line: 'Browse the aisles or ask Blizad. Choose one offering or a full stack.', color: 'var(--accent-2)', clip: 'pick' },
  { n: '2', title: 'Plan', line: 'One strategist maps targets, timelines and budget across every aisle you picked.', color: 'var(--fg)', clip: 'plan' },
  { n: '3', title: 'Build & launch', line: 'Campaigns, sites and tools go live, tracked from day one.', color: 'var(--spark)', clip: 'build' },
  { n: '4', title: 'Compound', line: 'Weekly optimisation across marketing and tech, with one report.', color: 'var(--accent-2)', clip: 'compound' },
]

/** Paths written by `npm run media:video`. */
export const clipSources = (clip: string) => ({
  webm: `/media/video/${clip}.webm`,
  mp4: `/media/video/${clip}.mp4`,
  poster: `/media/video/${clip}.webp`,
  duo: `/media/video/${clip}-duo.webp`,
})

export const WALL_MEDIA = {
  webm: '/media/video/wall.webm',
  mp4: '/media/video/wall.mp4',
  poster: '/media/video/wall-poster.webp',
  poster960: '/media/video/wall-poster-960.webp',
}
