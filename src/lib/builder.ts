/** Client for the guest website-builder API. Public values only: never put a secret in a VITE_ variable. */
import { builderErrors } from '../content/websiteBuilder'

export const BUILDER_API = ((import.meta.env.VITE_BUILDER_API_URL as string | undefined) ?? '').replace(/\/$/, '')
export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) ?? ''
/** Without both values the page shows its "switching on soon" state instead of a form that cannot work. */
export const builderEnabled = Boolean(BUILDER_API && TURNSTILE_SITE_KEY)

export const STAGES = ['intake', 'plan', 'copy', 'review', 'render'] as const
export type Stage = (typeof STAGES)[number]

export interface JobView {
  id: string
  status: 'queued' | 'running' | 'succeeded' | 'failed'
  stage: Stage
  error_code: string | null
  preview_url: string | null
}

/** Carries a code that maps to a visitor-facing message in `builderErrors`. */
export class BuilderError extends Error {
  code: string
  constructor(code: string) {
    super(code)
    this.code = code
  }
}

export const errorMessage = (code: string) => builderErrors[code] ?? builderErrors.unknown

async function codeFrom(res: Response): Promise<string> {
  if (res.status === 503) return 'unavailable'
  if (res.status === 422) return 'invalid'
  try {
    const body = (await res.json()) as { detail?: unknown }
    const detail = body.detail
    if (detail && typeof detail === 'object' && 'code' in detail && typeof detail.code === 'string') return detail.code
  } catch {
    /* not JSON: fall through */
  }
  return 'unknown'
}

export async function createGeneration(request: string, turnstileToken: string, signal: AbortSignal): Promise<string> {
  let res: Response
  try {
    res = await fetch(`${BUILDER_API}/v1/guest/generations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request, turnstile_token: turnstileToken }),
      signal,
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new BuilderError('network')
  }
  if (!res.ok) throw new BuilderError(await codeFrom(res))
  const body = (await res.json()) as { job_id?: string }
  if (!body.job_id) throw new BuilderError('unknown')
  return body.job_id
}

/** "Try another look": same words, a new design, no AI call. Returns the new render job's id (poll it like any job). */
export async function restyleGeneration(jobId: string, turnstileToken: string, signal: AbortSignal): Promise<string> {
  let res: Response
  try {
    res = await fetch(`${BUILDER_API}/v1/guest/generations/${encodeURIComponent(jobId)}/restyle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ turnstile_token: turnstileToken }),
      signal,
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new BuilderError('network')
  }
  if (!res.ok) throw new BuilderError(await codeFrom(res))
  const body = (await res.json()) as { job_id?: string }
  if (!body.job_id) throw new BuilderError('unknown')
  return body.job_id
}

export async function fetchJob(jobId: string, signal: AbortSignal): Promise<JobView> {
  const res = await fetch(`${BUILDER_API}/v1/guest/jobs/${encodeURIComponent(jobId)}`, { signal })
  if (!res.ok) throw new BuilderError(await codeFrom(res))
  return (await res.json()) as JobView
}

/** Only plain http(s) URLs may become an iframe source. Anything else (javascript:, data:) is refused. */
export function safePreviewUrl(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}
