import { useEffect, useState, type ComponentType } from 'react'
import { useMotion } from '../motion/MotionProvider'
import { useSceneTier } from '../motion/useSceneTier'

type SceneModule = { Scene3DCanvas: ComponentType<{ tier: 'full' | 'light' }> }

/**
 * The only file in `Layout.tsx`'s import graph that may ever lead to `three`/
 * `@react-three/*`. This file itself must NEVER statically import them.
 *
 * Why this is safe under `vite-react-ssg`'s real Node prerendering (not just
 * "structurally similar" to a client-only app): the dynamic `import('./ImmersiveCanvas')`
 * call sits inside a `useEffect` body, which React/Node never executes outside a
 * committed DOM. A `React.lazy` + `Suspense` version would NOT be safe here —
 * `vite-react-ssg`'s prerender still invokes a lazy factory's `import()` during
 * the server render pass even inside `Suspense`, which is exactly where a
 * three.js module-eval side effect could surface. A plain effect-gated function
 * call has no such edge: nothing three-related is reachable from any module
 * graph the prerenderer walks.
 */
export function Scene3DBoundary() {
  const { enabled } = useMotion() // false in Node, false until motion is accepted on the client
  const tier = useSceneTier() // 'full' | 'light' | 'static' | null
  const [mod, setMod] = useState<SceneModule | null>(null)

  // The ~236KB 3D chunk is fetched only when a [data-3d] section is actually in the page (Home), and only
  // once the browser is idle, so it never competes with first paint. Static/reduced-motion tiers never load it.
  useEffect(() => {
    if (tier !== 'full' && tier !== 'light') return
    let cancelled = false
    let started = false
    let idle = 0
    const load = () => {
      if (started || cancelled) return
      started = true
      import('./ImmersiveCanvas').then((m) => {
        if (!cancelled) setMod(m)
      })
    }
    const schedule = () => {
      if (started || idle) return
      idle = 1
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(load, { timeout: 1500 })
      else window.setTimeout(load, 300)
    }
    const present = () => document.querySelector('[data-3d]') !== null
    const mo = new MutationObserver(() => {
      if (present()) {
        mo.disconnect()
        schedule()
      }
    })
    if (present()) schedule()
    else mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      cancelled = true
      mo.disconnect()
    }
  }, [tier])

  if (!enabled || tier === 'static' || tier === null || !mod) return null /* the hero renders BoltFallback itself */
  return <mod.Scene3DCanvas tier={tier} />
}
