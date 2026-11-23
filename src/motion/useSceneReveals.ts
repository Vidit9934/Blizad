import type { RefObject } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { MQ } from './MotionProvider'

/** Seconds the preloader occupies on a first visit (see preloader.css). */
const PRELOADER_SECONDS = 1.3

/**
 * `data-reveal-delay="0.2"` → 0.2s. `"arrival"` or `"arrival+0.2"` waits for the
 * preloader on a first visit and starts almost at once on repeat visits.
 */
function parseDelay(value: string | undefined) {
  if (!value) return 0
  if (!value.startsWith('arrival')) return Number(value) || 0
  const extra = Number(value.slice('arrival'.length)) || 0
  return (document.documentElement.dataset.seen ? 0.1 : PRELOADER_SECONDS) + extra
}

/**
 * Declarative reveals for everything inside `scope`:
 *  - `data-reveal="lines"`  line-mask reveal (yPercent 110 → 0), staggered in reading order
 *  - `data-reveal="scrub"`  words scrub from 18% to 100% opacity with scroll
 *  - `data-reveal="rise"`   a quiet block entrance for non-text pieces (used sparingly)
 *  - `data-reveal="image"`  mask reveal (clip-path from the bottom) + 1.08 → 1 settle on inner <img>s
 *  - `data-parallax`        ±6% yPercent scrub (big images only; put it on the <img>, not the frame)
 * Content is fully visible in the server HTML; motion only starts on the client
 * and only when the visitor accepts motion.
 */
export function useSceneReveals(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.full, () => {
        const root = scope.current
        if (!root) return

        root.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
          const delay = parseDelay(el.dataset.revealDelay)
          // Interactive lists (the client roll call): SplitText would rebuild the DOM React owns, so
          // instead group the inline <li>s by the line they sit on and lift each line out of its own
          // mask (`[data-revealing] > li { overflow: clip }` in base.css, only while the reveal runs so
          // focus rings are never clipped afterwards). Same timing as the text version.
          if (el.matches('ul, ol')) {
            const lines = new Map<number, HTMLElement[]>()
            el.querySelectorAll<HTMLElement>(':scope > li').forEach((li) => {
              const top = Math.round(li.offsetTop / 4)
              lines.set(top, [...(lines.get(top) ?? []), ...(Array.from(li.children) as HTMLElement[])])
            })
            el.dataset.revealing = ''
            const tl = gsap.timeline({
              delay: 0.1 + delay,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              onComplete: () => delete el.dataset.revealing,
            })
            ;[...lines.values()].forEach((items, i) => tl.from(items, { yPercent: 110, duration: 1.1, ease: 'power3.out', clearProps: 'transform' }, i * 0.09))
            return
          }
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.1,
                ease: 'power3.out',
                stagger: 0.09,
                delay: 0.1 + delay,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              }),
          })
        })

        root.querySelectorAll<HTMLElement>('[data-reveal="scrub"]').forEach((el) => {
          const split = SplitText.create(el, { type: 'words' })
          gsap.fromTo(
            split.words,
            { opacity: 0.18 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: 0.8 },
            },
          )

          // Opt-in only (`data-reveal-pointer="weight"`, used by Dream alone — the
          // "spend boldness in one place" rule still holds, one scene only): words
          // swell toward the cursor across weight, size and tracking together —
          // not weight alone — scoped to this element's own rect, never `document`.
          if (el.dataset.revealPointer === 'weight') {
            const words = split.words as HTMLElement[]
            const mmPointer = gsap.matchMedia()
            mmPointer.add(MQ.pointer, () => {
              gsap.set(words, { transformOrigin: '50% 50%' })
              const weightSetters = words.map((word) => gsap.quickTo(word, 'fontWeight', { duration: 0.5, ease: 'power3.out' }))
              const scaleSetters = words.map((word) => gsap.quickTo(word, 'scale', { duration: 0.5, ease: 'power3.out' }))
              const trackingSetters = words.map((word) => gsap.quickTo(word, 'letterSpacing', { duration: 0.5, ease: 'power3.out' }))
              // Plain numbers, not unit strings: quickTo infers and keeps the
              // unit ("em") from the value already set in CSS (.dream__text
              // .word's baseline letter-spacing), so a bare number here stays
              // in em rather than defaulting to px.
              const apply = (index: number, t: number) => {
                weightSetters[index](450 + t * 200)
                scaleSetters[index](1 + t * 0.14)
                trackingSetters[index](-0.01 - t * 0.015)
              }
              const move = (event: PointerEvent) => {
                words.forEach((word, index) => {
                  const rect = word.getBoundingClientRect()
                  const distance = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2))
                  apply(index, gsap.utils.clamp(0, 1, 1 - distance / 220))
                })
              }
              const leave = () => words.forEach((_, index) => apply(index, 0))
              el.addEventListener('pointermove', move)
              el.addEventListener('pointerleave', leave)
              return () => {
                el.removeEventListener('pointermove', move)
                el.removeEventListener('pointerleave', leave)
              }
            })
          }
        })

        root.querySelectorAll<HTMLElement>('[data-reveal="rise"]').forEach((el, index) => {
          gsap.from(el, {
            y: 36,
            opacity: 0,
            duration: 1.2,
            ease: 'expo.out',
            delay: (index % 4) * 0.08,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })

        // v4 image entrance: mask rises open, the picture settles from 1.08 → 1. Once per image.
        root.querySelectorAll<HTMLElement>('[data-reveal="image"]').forEach((el) => {
          const img = el.querySelectorAll('img')
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
          tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', clearProps: 'clipPath' })
          if (img.length) tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 0.9, ease: 'expo.out', clearProps: 'scale' }, 0)
        })

        // v4 parallax for big images only (founders, work): ±6% drift while the frame crosses the viewport.
        root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
          gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      })
    },
    { scope },
  )
}
