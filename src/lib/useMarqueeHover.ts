import { useEffect, useRef } from 'react'

/**
 * Slow every `.marquee__track` inside the returned ref on hover WITHOUT the jump.
 * Changing `animation-duration` mid-flight rescales progress (currentTime / duration), so the
 * track teleports. playbackRate keeps currentTime, so the track only changes speed.
 * The rate glides to its target each frame; reduced motion skips it (the band is static then).
 */
export function useMarqueeHover<T extends HTMLElement>({ slow = 0.25, ease = 0.08 } = {}) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let target = 1
    let rate = 1
    let raf = 0
    // re-queried every tick so a re-rendered track is never stale
    const animations = () =>
      Array.from(root.querySelectorAll<HTMLElement>('.marquee__track')).flatMap((t) => t.getAnimations())

    const tick = () => {
      rate += (target - rate) * ease
      if (Math.abs(target - rate) < 0.004) rate = target
      for (const a of animations()) a.playbackRate = rate
      raf = rate === target ? 0 : requestAnimationFrame(tick)
    }
    const go = (next: number) => {
      target = next
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const enter = () => go(slow)
    const leave = () => go(1)

    root.addEventListener('pointerenter', enter)
    root.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('pointerenter', enter)
      root.removeEventListener('pointerleave', leave)
    }
  }, [slow, ease])

  return ref
}
