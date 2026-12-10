/** All copy for the /website-builder tool page. Components render this; they never hard-code claims. */

export const builderCopy = {
  title: 'Describe it. Watch it get built.',
  line: 'Tell us about your business in a few lines. Your one-page site appears here.',
  seoTitle: 'Website Builder: describe your business and see a live site',
  seoDescription:
    'Describe your business in a few lines and the BlizAd website builder drafts a one-page site you can preview right here.',
  label: 'What does your business do?',
  hint: 'Who you serve, where, and the feel you want.',
  placeholder: 'Example: a boutique wedding photographer in Chennai, warm and cinematic',
  submit: 'Build my site',
  consent: 'Your description is sent to our site generator and an AI provider. Please leave out personal details.',
  checkLabel: 'Quick check that you are human',
  needCheck: 'Please finish the quick check first.',
  tooShort: 'Add a little more detail, at least 10 characters.',
  noScript: 'The builder needs JavaScript.',
  offTitle: 'The builder is switching on soon.',
  offLine: 'Until then, tell us about your project and we will build it with you.',
  progressTitle: 'Building your site',
  resultTitle: 'Here is your site',
  resultNote: 'This is a first draft. Photos shown are examples only.',
  openFull: 'Open full page',
  desktop: 'Desktop',
  phone: 'Phone',
  tryAgain: 'Try another description',
  anotherLook: 'Try another look',
  anotherLookNote: 'Same words, a new design.',
  restyling: 'Designing a new look…',
  lookCheck: 'Quick check before a new look',
  retry: 'Try again',
  ctaTitle: 'Want this built properly?',
  ctaLine: 'A BlizAd designer and developer can take it from here.',
  ctaButton: 'Talk to BlizAd',
  slowNote: 'Still building. This is taking longer than usual.',
  noIframe: 'If the preview does not load, open it on its own page.',
} as const

/** Longest brief the form accepts. The API enforces its own limit and wins if they differ. */
export const MAX_BRIEF = 800
export const MIN_BRIEF = 10

export const exampleBriefs = [
  'A boutique wedding photographer in Chennai, warm and cinematic',
  'A direct-to-home cotton bedsheet brand, calm and minimal',
  'A physiotherapy clinic in Raipur that people trust, clean and friendly',
] as const

/** The five real pipeline stages, in order, in plain language. Keys match the API's `stage`. */
export const stageLabels = [
  { key: 'intake', label: 'Reading your description' },
  { key: 'plan', label: 'Choosing the look' },
  { key: 'copy', label: 'Writing the words' },
  { key: 'review', label: 'Checking quality' },
  { key: 'render', label: 'Building the page' },
] as const

/** Error code (API `error_code`, API `detail.code`, or a client code) to a message a visitor can act on. */
export const builderErrors: Record<string, string> = {
  verification_failed: 'We could not confirm you are human. Please try again.',
  ip_limit: 'You have used today’s builds. Please come back tomorrow.',
  restyle_limit: 'You have tried today’s new looks. Please come back tomorrow.',
  not_restylable: 'This site cannot get a new look. Try another description instead.',
  restyle_failed: 'We could not find another look that fits. Try another description.',
  global_limit: 'The builder is busy today. Please try again later.',
  unavailable: 'The builder is not available right now. Please try again later.',
  invalid: 'Please check your description and try again.',
  network: 'We could not reach the builder. Check your connection and try again.',
  llm_unavailable: 'Our AI provider is busy right now. Try again in a minute.',
  llm_invalid: 'We could not shape that description into a site. Try rewording it.',
  plan_invalid: 'We could not shape that description into a site. Try rewording it.',
  quality_failed: 'We could not reach a quality we are happy with. Try rewording your description.',
  build_failed: 'The site was written but did not build. Please try again.',
  timeout: 'That took too long. Please try again.',
  unknown: 'Something went wrong. Please try again.',
}
