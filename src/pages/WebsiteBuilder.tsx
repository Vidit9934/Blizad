import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Seo, breadcrumbLd, faqLd } from '../components/Seo'
import { pageCopy } from '../content/pageCopy'
import { Turnstile } from '../components/Turnstile'
import { MAX_BRIEF, MIN_BRIEF, builderCopy as copy, exampleBriefs, stageLabels } from '../content/websiteBuilder'
import { services } from '../content/services'
import { TURNSTILE_SITE_KEY, STAGES, builderEnabled } from '../lib/builder'
import { scrollToPanel } from '../lib/scrollToPanel'
import { useGeneration } from '../lib/useGeneration'
import { PageHero, PageSection } from './PageHero'
import { PageProse } from './PageProse'
import './website-builder.css'

const prose = pageCopy['website-builder']
const buildService = services.find((service) => service.slug === 'web-development')?.name ?? ''
const contactHref = `/contact?type=project${buildService ? `&service=${encodeURIComponent(buildService)}` : ''}`

const clock = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** Elapsed time is a real measured value, so it is the one place this page uses the mono face. */
function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(since)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return <span className="builder-elapsed">{clock(now - since)}</span>
}

export function Component() {
  const { state, start, restyle, reset } = useGeneration()
  const [text, setText] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [checkKey, setCheckKey] = useState(0)
  const [lookToken, setLookToken] = useState<string | null>(null)
  const [lookKey, setLookKey] = useState(0)
  const [problem, setProblem] = useState('')
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop')
  const uid = useId()
  const alertRef = useRef<HTMLDivElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const phase = state.phase

  // A Turnstile token is single-use: get a fresh one whenever an attempt ends.
  useEffect(() => {
    if (phase === 'failed' || phase === 'done') setCheckKey((n) => n + 1)
  }, [phase])
  useEffect(() => {
    // Scroll the new state clear of the fixed nav and focus it (screen readers hear the change too).
    if (phase === 'submitting') scrollToPanel(progressRef.current)
    if (phase === 'failed') scrollToPanel(alertRef.current)
    if (phase === 'done') scrollToPanel(resultRef.current)
  }, [phase])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const brief = text.trim()
    if (brief.length < MIN_BRIEF) return setProblem(copy.tooShort)
    if (!token) return setProblem(copy.needCheck)
    setProblem('')
    void start(brief, token)
    setToken(null) // single-use: the next attempt gets a fresh one
  }

  // The result view has its own check for "Try another look"; refresh it after every restyle attempt (single-use).
  const restyleStatus = phase === 'done' ? state.restyle.status : 'idle'
  useEffect(() => {
    if (restyleStatus !== 'working') setLookKey((n) => n + 1)
  }, [restyleStatus])

  const anotherLook = () => {
    if (!lookToken || restyleStatus === 'working') return
    void restyle(lookToken)
    setLookToken(null)
  }

  const showForm = phase === 'idle' || phase === 'failed'

  return (
    <>
      <Seo
        title={prose.seoTitle}
        description={prose.description}
        path="/website-builder"
        jsonLd={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Website Builder', path: '/website-builder' }]), faqLd(prose.faqs)]}
      />
      <PageHero title={prose.h1} line={prose.line} />

      <PageSection labelledBy="builder-title">
        <div className="shell shell--wide builder">
          <h2 id="builder-title" className="visually-hidden">
            {copy.progressTitle}
          </h2>

          {!builderEnabled && (
            <div className="panel builder-off">
              <h3>{copy.offTitle}</h3>
              <p className="t-lead">{copy.offLine}</p>
              <Link to={contactHref} className="btn btn--primary">
                {copy.ctaButton}
              </Link>
            </div>
          )}

          {builderEnabled && showForm && (
            <form className="panel builder-form" onSubmit={submit} noValidate>
              {phase === 'failed' && (
                <div ref={alertRef} role="alert" tabIndex={-1} className="builder-alert">
                  {state.message}
                </div>
              )}
              <div className="field">
                <label htmlFor={`${uid}-brief`}>{copy.label}</label>
                <p className="builder-hint" id={`${uid}-hint`}>
                  {copy.hint}
                </p>
                <textarea
                  id={`${uid}-brief`}
                  value={text}
                  maxLength={MAX_BRIEF}
                  rows={4}
                  placeholder={copy.placeholder}
                  aria-describedby={`${uid}-hint${problem ? ` ${uid}-err` : ''}`}
                  aria-invalid={problem ? true : undefined}
                  onChange={(event) => {
                    setText(event.target.value)
                    if (problem) setProblem('')
                  }}
                />
                {problem && (
                  <p className="field-error" id={`${uid}-err`}>
                    {problem}
                  </p>
                )}
              </div>

              <ul className="builder-examples" role="list">
                {exampleBriefs.map((brief) => (
                  <li key={brief}>
                    <button type="button" className="builder-example" onClick={() => setText(brief)}>
                      {brief}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="builder-row">
                <div>
                  <span className="visually-hidden">{copy.checkLabel}</span>
                  <Turnstile siteKey={TURNSTILE_SITE_KEY} onToken={setToken} resetKey={checkKey} />
                </div>
                <button type="submit" className="btn btn--primary btn--large">
                  {copy.submit}
                </button>
              </div>
              <p className="builder-consent">{copy.consent}</p>
              <noscript>
                <p className="builder-consent">
                  {copy.noScript} <Link to={contactHref}>{copy.ctaButton}</Link>
                </p>
              </noscript>
            </form>
          )}

          {builderEnabled && (phase === 'submitting' || phase === 'running') && (
            <div ref={progressRef} tabIndex={-1} className="panel builder-progress" role="status" aria-live="polite">
              <div className="builder-progress__head">
                <h3>{copy.progressTitle}</h3>
                {phase === 'running' && <Elapsed since={state.startedAt} />}
              </div>
              <ol className="builder-stages" role="list">
                {stageLabels.map((stage, index) => {
                  const current = phase === 'running' ? STAGES.indexOf(state.stage) : -1
                  const reached = phase === 'running' ? state.reached : -1
                  const status = index === current ? 'active' : index < reached ? 'done' : 'todo'
                  return (
                    <li key={stage.key} className="builder-stage" data-status={status}>
                      <span className="builder-stage__dot" aria-hidden />
                      <span>{stage.label}</span>
                      {status === 'active' && <span className="visually-hidden"> (in progress)</span>}
                    </li>
                  )
                })}
              </ol>
              {phase === 'running' && state.slow && <p className="builder-hint">{copy.slowNote}</p>}
              <div className="builder-bar" aria-hidden>
                <span
                  className="builder-bar__fill"
                  style={{ transform: `scaleX(${phase === 'running' ? (Math.max(state.reached, STAGES.indexOf(state.stage)) + 0.5) / STAGES.length : 0.04})` }}
                />
              </div>
            </div>
          )}

          {builderEnabled && phase === 'done' && (
            <div className="builder-result">
              <div className="builder-result__head">
                <div>
                  <h3 ref={resultRef} tabIndex={-1}>
                    {copy.resultTitle}
                  </h3>
                  <p className="builder-hint">{copy.resultNote}</p>
                </div>
                <div className="builder-result__tools">
                  <div className="builder-toggle" role="group" aria-label="Preview size">
                    {(['desktop', 'phone'] as const).map((id) => (
                      <button key={id} type="button" aria-pressed={device === id} onClick={() => setDevice(id)}>
                        {id === 'desktop' ? copy.desktop : copy.phone}
                      </button>
                    ))}
                  </div>
                  <a className="btn btn--quiet" href={state.previewUrl} target="_blank" rel="noopener noreferrer">
                    {copy.openFull}
                  </a>
                </div>
              </div>

              <div className="panel builder-look">
                <div className="builder-look__check">
                  <span className="visually-hidden">{copy.lookCheck}</span>
                  <Turnstile siteKey={TURNSTILE_SITE_KEY} onToken={setLookToken} resetKey={lookKey} />
                </div>
                <div className="builder-look__action">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={anotherLook}
                    disabled={!lookToken || state.restyle.status === 'working'}
                    aria-busy={state.restyle.status === 'working'}
                  >
                    {copy.anotherLook}
                  </button>
                  <p className="builder-hint" role="status" aria-live="polite">
                    {state.restyle.status === 'working' ? copy.restyling : copy.anotherLookNote}
                  </p>
                </div>
                {state.restyle.status === 'failed' && (
                  <div role="alert" className="builder-alert">
                    {state.restyle.message}
                  </div>
                )}
              </div>

              <div className="builder-frame" data-device={device} data-product-screen data-busy={state.restyle.status === 'working' || undefined}>
                <iframe
                  key={state.previewUrl}
                  title="Your generated website"
                  src={state.previewUrl}
                  sandbox="allow-scripts allow-same-origin"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="builder-hint">{copy.noIframe}</p>

              <div className="panel builder-cta">
                <div>
                  <h3>{copy.ctaTitle}</h3>
                  <p className="t-lead">{copy.ctaLine}</p>
                </div>
                <div className="btn-row">
                  <Link to={contactHref} className="btn btn--primary">
                    {copy.ctaButton}
                  </Link>
                  <button type="button" className="btn btn--quiet" onClick={reset}>
                    {copy.tryAgain}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </PageSection>
      <PageProse copy={prose} />
    </>
  )
}
