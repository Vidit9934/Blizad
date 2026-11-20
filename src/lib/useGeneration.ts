import { useCallback, useEffect, useRef, useState } from 'react'
import { BuilderError, STAGES, createGeneration, errorMessage, fetchJob, safePreviewUrl, type Stage } from './builder'
import { track } from './track'

const POLL_MS = 2000
const GIVE_UP_MS = 5 * 60 * 1000
const MAX_POLL_FAILURES = 5
/** Waiting this long at the final step means the page builder is busy or not picking jobs up; say so calmly. */
const SLOW_RENDER_MS = 60 * 1000

export type GenerationState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  /** `reached` is the furthest stage seen: the reviewer can send a job back a step, but progress never goes backwards. */
  | { phase: 'running'; stage: Stage; reached: number; startedAt: number; slow: boolean }
  | { phase: 'done'; previewUrl: string }
  | { phase: 'failed'; code: string; message: string }

/** Submit a brief, poll the job every 2s, and end in `done` (with a preview URL) or `failed`. Cleans up on unmount. */
export function useGeneration() {
  const [state, setState] = useState<GenerationState>({ phase: 'idle' })
  const control = useRef<AbortController | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const stop = useCallback(() => {
    control.current?.abort()
    window.clearTimeout(timer.current)
  }, [])
  useEffect(() => stop, [stop])

  const reset = useCallback(() => {
    stop()
    setState({ phase: 'idle' })
  }, [stop])

  const start = useCallback(
    async (request: string, turnstileToken: string) => {
      stop()
      const ctl = new AbortController()
      control.current = ctl
      setState({ phase: 'submitting' })
      track('builder_start')

      const fail = (code: string) => {
        if (ctl.signal.aborted) return
        track('builder_fail', { builder_error: code })
        setState({ phase: 'failed', code, message: errorMessage(code) })
      }

      let jobId: string
      try {
        jobId = await createGeneration(request, turnstileToken, ctl.signal)
      } catch (error) {
        fail(error instanceof BuilderError ? error.code : 'unknown')
        return
      }

      const startedAt = Date.now()
      let reached = 0
      let failures = 0
      let renderQueuedAt: number | null = null
      setState({ phase: 'running', stage: 'intake', reached, startedAt, slow: false })

      const poll = async () => {
        if (ctl.signal.aborted) return
        if (Date.now() - startedAt > GIVE_UP_MS) return fail('timeout')
        try {
          const job = await fetchJob(jobId, ctl.signal)
          failures = 0
          if (job.status === 'succeeded') {
            const previewUrl = safePreviewUrl(job.preview_url)
            if (!previewUrl) return fail('build_failed')
            track('builder_success')
            setState({ phase: 'done', previewUrl })
            return
          }
          if (job.status === 'failed') return fail(job.error_code ?? 'unknown')
          reached = Math.max(reached, STAGES.indexOf(job.stage))
          // Queued at the render step means nobody has picked it up yet.
          renderQueuedAt = job.status === 'queued' && job.stage === 'render' ? (renderQueuedAt ?? Date.now()) : null
          const slow = renderQueuedAt !== null && Date.now() - renderQueuedAt > SLOW_RENDER_MS
          setState((current) => (current.phase === 'running' ? { ...current, stage: job.stage, reached, slow } : current))
        } catch (error) {
          if (ctl.signal.aborted) return
          if (error instanceof BuilderError && error.code !== 'network') return fail(error.code)
          if (++failures >= MAX_POLL_FAILURES) return fail('network')
        }
        timer.current = window.setTimeout(() => void poll(), POLL_MS)
      }
      void poll()
    },
    [stop],
  )

  return { state, start, reset }
}
