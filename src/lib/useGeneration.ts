import { useCallback, useEffect, useRef, useState } from 'react'
import { BuilderError, STAGES, createGeneration, errorMessage, fetchJob, restyleGeneration, safePreviewUrl, type Stage } from './builder'
import { track } from './track'

const POLL_MS = 2000
const GIVE_UP_MS = 5 * 60 * 1000
const MAX_POLL_FAILURES = 5
/** Waiting this long at the final step means the page builder is busy or not picking jobs up; say so calmly. */
const SLOW_RENDER_MS = 60 * 1000

/** A restyle runs while the current preview stays on screen; a failure is shown there, never by dropping back to the form. */
export type Restyle = { status: 'idle' } | { status: 'working' } | { status: 'failed'; message: string }

export type GenerationState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  /** `reached` is the furthest stage seen: the reviewer can send a job back a step, but progress never goes backwards. */
  | { phase: 'running'; stage: Stage; reached: number; startedAt: number; slow: boolean }
  | { phase: 'done'; previewUrl: string; jobId: string; restyle: Restyle }
  | { phase: 'failed'; code: string; message: string }

interface PollHandlers {
  done: (previewUrl: string) => void
  fail: (code: string) => void
  progress?: (stage: Stage, slow: boolean) => void
}

/** Poll one job every 2s until it succeeds, fails, times out or is aborted. */
function pollJob(jobId: string, signal: AbortSignal, timer: { current: number | undefined }, on: PollHandlers) {
  const startedAt = Date.now()
  let failures = 0
  let renderQueuedAt: number | null = null
  const poll = async () => {
    if (signal.aborted) return
    if (Date.now() - startedAt > GIVE_UP_MS) return on.fail('timeout')
    try {
      const job = await fetchJob(jobId, signal)
      failures = 0
      if (job.status === 'succeeded') {
        const previewUrl = safePreviewUrl(job.preview_url)
        return previewUrl ? on.done(previewUrl) : on.fail('build_failed')
      }
      if (job.status === 'failed') return on.fail(job.error_code ?? 'unknown')
      // Queued at the render step means nobody has picked it up yet.
      renderQueuedAt = job.status === 'queued' && job.stage === 'render' ? (renderQueuedAt ?? Date.now()) : null
      on.progress?.(job.stage, renderQueuedAt !== null && Date.now() - renderQueuedAt > SLOW_RENDER_MS)
    } catch (error) {
      if (signal.aborted) return
      if (error instanceof BuilderError && error.code !== 'network') return on.fail(error.code)
      if (++failures >= MAX_POLL_FAILURES) return on.fail('network')
    }
    timer.current = window.setTimeout(() => void poll(), POLL_MS)
  }
  void poll()
}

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

  const begin = () => {
    stop()
    const ctl = new AbortController()
    control.current = ctl
    return ctl
  }

  const start = useCallback(
    async (request: string, turnstileToken: string) => {
      const ctl = begin()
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
      setState({ phase: 'running', stage: 'intake', reached, startedAt, slow: false })
      pollJob(jobId, ctl.signal, timer, {
        fail,
        done: (previewUrl) => {
          track('builder_success')
          setState({ phase: 'done', previewUrl, jobId, restyle: { status: 'idle' } })
        },
        progress: (stage, slow) => {
          reached = Math.max(reached, STAGES.indexOf(stage))
          setState((current) => (current.phase === 'running' ? { ...current, stage, reached, slow } : current))
        },
      })
    },
    [stop],
  )

  /** New look for the site on screen: same words, no AI call. The old preview stays until the new one is ready. */
  const restyle = useCallback(
    async (turnstileToken: string) => {
      if (state.phase !== 'done' || state.restyle.status === 'working') return
      const ctl = begin()
      const setRestyle = (restyle: Restyle, next?: { previewUrl: string; jobId: string }) =>
        setState((current) => (current.phase === 'done' ? { ...current, ...next, restyle } : current))
      const fail = (code: string) => {
        if (ctl.signal.aborted) return
        track('builder_restyle_fail', { builder_error: code })
        setRestyle({ status: 'failed', message: errorMessage(code) })
      }
      setRestyle({ status: 'working' })
      track('builder_restyle')

      let jobId: string
      try {
        jobId = await restyleGeneration(state.jobId, turnstileToken, ctl.signal)
      } catch (error) {
        fail(error instanceof BuilderError ? error.code : 'unknown')
        return
      }
      pollJob(jobId, ctl.signal, timer, {
        fail,
        done: (previewUrl) => {
          track('builder_restyle_success')
          setRestyle({ status: 'idle' }, { previewUrl, jobId })
        },
      })
    },
    [state, stop],
  )

  return { state, start, restyle, reset }
}
