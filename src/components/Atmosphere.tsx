import { useEffect, useRef } from 'react'
import { MQ, useMotion } from '../motion/MotionProvider'
import { useScrollVelocity } from '../motion/useScrollVelocity'
import { weather, STORM_LEVELS, isStormPaused, onStormPause } from './immersive/weather'
import { installStrikeTriggers, onStrike, setStrikesAllowed, startAmbientStrikes } from './immersive/strike'
import { LightningLayer } from './immersive/LightningLayer'
import './atmosphere.css'

/**
 * Fixed background stack behind every page (see DESIGN.md v13, "thundersnow"):
 * ground gradient → drifting storm-cloud lights → wind-driven snow → persistent cone
 * → sheet-lightning flash → bolt lines (behind all content) → grain → vignette. Under reduced motion the snow is a single
 * still frame and nothing strikes.
 */
export function Atmosphere() {
  const { enabled } = useMotion()

  useEffect(() => {
    setStrikesAllowed(enabled)
    if (!enabled) return
    const stopTriggers = installStrikeTriggers()
    const stopAmbient = startAmbientStrikes()
    return () => {
      setStrikesAllowed(false)
      stopTriggers()
      stopAmbient()
    }
  }, [enabled])

  useStormLevel()
  useCharge()

  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atmosphere__ground" />
      <div className="atmosphere__light atmosphere__light--a" />
      <div className="atmosphere__light atmosphere__light--b" />
      <SnowCanvas animate={enabled} />
      <div className="atmosphere__cone" />
      <div className="atmosphere__flash" />
      <LightningLayer />
      <div className="atmosphere__grain" />
      <div className="atmosphere__vignette" />
    </div>
  )
}

/** How long one strike charges the page (logo glow, hero core halo, glass edges). Mirrors the reference concept. */
const CHARGE_MS = 650

/**
 * The charge: every bolt adds `html.struck` for CHARGE_MS. CSS only (no React state, no re-render) and local glows
 * only: it never flashes the page, so it sits outside the photosensitivity caps in strike.ts by construction.
 */
function useCharge() {
  useEffect(() => {
    const root = document.documentElement
    let timer = 0
    const unsubscribe = onStrike(() => {
      root.classList.add('struck')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => root.classList.remove('struck'), CHARGE_MS)
    })
    return () => {
      unsubscribe()
      window.clearTimeout(timer)
      root.classList.remove('struck')
    }
  }, [])
}

type StormName = keyof typeof STORM_LEVELS
const DEFAULT_STORM = STORM_LEVELS.light

/**
 * Reads `data-storm="full|heavy|medium|light|calm"` off the page's sections and points `weather.stormTarget`
 * at the one most on screen (inner pages without any default to light). One IntersectionObserver, re-synced by a
 * MutationObserver because this component outlives route changes — no scroll listener.
 */
function useStormLevel() {
  useEffect(() => {
    const ratios = new Map<HTMLElement, number>()
    const watched = new Set<HTMLElement>()

    const evaluate = () => {
      let best: HTMLElement | null = null
      let max = 0.05
      for (const [el, ratio] of ratios) {
        if (el.isConnected && ratio > max) {
          max = ratio
          best = el
        }
      }
      const level = best ? STORM_LEVELS[best.dataset.storm as StormName] : undefined
      weather.stormTarget = level ?? DEFAULT_STORM
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) ratios.set(entry.target as HTMLElement, entry.intersectionRatio)
        evaluate()
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
    )

    const sync = () => {
      let changed = false
      for (const el of watched) {
        if (!el.isConnected) {
          io.unobserve(el)
          watched.delete(el)
          ratios.delete(el)
          changed = true
        }
      }
      document.querySelectorAll<HTMLElement>('[data-storm]').forEach((el) => {
        if (watched.has(el)) return
        watched.add(el)
        io.observe(el)
      })
      if (changed) evaluate()
    }

    sync()
    let raf = 0
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(sync)
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      cancelAnimationFrame(raf)
      weather.stormTarget = DEFAULT_STORM
    }
  }, [])
}

/** 0 = far, 1 = mid, 2 = near. */
interface Flake {
  x: number
  y: number
  layer: 0 | 1 | 2
  speed: number
  size: number
  alpha: number
  phase: number
  freq: number
  depth: number
}

const SNOW = '234,244,255' // --snow #EAF4FF
const LAYER = [
  { size: [1.4, 2], alpha: 0.45, speed: [0.25, 0.45], depth: 0.25 },
  { size: [2, 3], alpha: 0.7, speed: [0.55, 0.9], depth: 0.55 },
  { size: [4, 7], alpha: 0.85, speed: [1.3, 2], depth: 1 },
] as const

/** Soft round flake, drawn once offscreen so near flakes are a drawImage, never a gradient per frame. */
function makeSprite() {
  const size = 32
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = size
  const g = sprite.getContext('2d')
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    grad.addColorStop(0, `rgba(${SNOW},1)`)
    grad.addColorStop(0.35, `rgba(${SNOW},0.55)`)
    grad.addColorStop(1, `rgba(${SNOW},0)`)
    g.fillStyle = grad
    g.fillRect(0, 0, size, size)
  }
  return sprite
}

/** Cursor repel: radius ~95px (squared), push per frame at the centre. From the Blizzard concept. */
const REPEL_R2 = 9000
const REPEL_FORCE = 1.8

const between = (range: readonly [number, number]) => range[0] + Math.random() * (range[1] - range[0])

/**
 * Snow driven by ONE wind (weather.wind) with three depth layers. Scroll speed is the gust (replaces the old echo
 * rings, same useScrollVelocity signal); weather.stormLevel scales how many flakes are active and how fast they
 * move; weather.flash lights them during a strike; flakes move away from the cursor (fine pointers only). Caps: ≤ 110 flakes (45 under 700px), DPR ≤ 1.5, paused when
 * the tab is hidden. `animate={false}` (reduced motion) draws one still frame.
 */
function SnowCanvas({ animate }: { animate: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const gust = useRef(0)

  useScrollVelocity((velocity) => {
    gust.current = velocity
    weather.gust = velocity
  })

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const sprite = makeSprite()
    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let frame = 0
    let running = true
    let last = performance.now()
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    /** Cursor in viewport px for the repel (off-screen until the pointer moves). */
    const cursor = { x: -9999, y: -9999 }
    const finePointer = window.matchMedia(MQ.pointer).matches

    const spawn = (layer: 0 | 1 | 2, anywhere: boolean): Flake => {
      const spec = LAYER[layer]
      return {
        x: Math.random() * (width + 80) - 40,
        y: anywhere ? Math.random() * height : -10 - Math.random() * 40,
        layer,
        speed: between(spec.speed),
        size: between(spec.size),
        alpha: spec.alpha * (0.8 + Math.random() * 0.4),
        phase: Math.random() * Math.PI * 2,
        freq: 0.6 + Math.random() * 1.2,
        depth: spec.depth,
      }
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const small = width < 700
      const total = small ? 45 : 110
      const near = small ? 3 : 6
      const mid = Math.round((total - near) * 0.3)
      // Layers are interleaved so a lower storm level thins every depth, not just the far one.
      const list: Flake[] = []
      for (let i = 0; i < total; i++) {
        const layer: 0 | 1 | 2 = i < near ? 2 : i < near + mid ? 1 : 0
        list.push(spawn(layer, true))
      }
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[list[i], list[j]] = [list[j], list[i]]
      }
      flakes = list
      if (!animate || isStormPaused()) render(0)
    }

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height)
      const level = weather.stormLevel
      const active = Math.ceil(flakes.length * (0.12 + 0.88 * level))
      const lit = 1 + weather.flash * 1.4
      const streak = Math.max(0, gust.current - 0.12) * 14
      const wx = weather.wind.x
      const wy = weather.wind.y

      for (let i = 0; i < active; i++) {
        const flake = flakes[i]
        const px = flake.x + pointer.x * flake.depth * 14 + Math.sin(t * flake.freq + flake.phase) * 6 * flake.depth
        const py = flake.y + pointer.y * flake.depth * 14
        const alpha = Math.min(1, flake.alpha * lit)

        if (flake.layer === 2) {
          const s = flake.size * 3.2
          ctx.globalAlpha = alpha
          ctx.drawImage(sprite, px - s / 2, py - s / 2, s, s)
        } else if (streak > 0.5 && flake.layer === 1) {
          ctx.globalAlpha = alpha
          ctx.strokeStyle = `rgb(${SNOW})`
          ctx.lineWidth = flake.size * 0.7
          ctx.beginPath()
          ctx.moveTo(px - wx * streak * 2, py - wy * streak * 2)
          ctx.lineTo(px, py)
          ctx.stroke()
        } else {
          ctx.globalAlpha = alpha
          ctx.fillStyle = `rgb(${SNOW})`
          ctx.fillRect(px, py, flake.size, flake.size)
        }
      }
      ctx.globalAlpha = 1
    }

    const draw = (now: number) => {
      if (!running) return
      const dt = Math.min(now - last, 50) / 16.67
      last = now
      weather.stormLevel += (weather.stormTarget - weather.stormLevel) * Math.min(1, 0.04 * dt)
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05

      const wind = (0.6 + 0.4 * weather.stormLevel) * (1 + gust.current * 3.5)
      for (const flake of flakes) {
        flake.x += weather.wind.x * flake.speed * wind * dt
        flake.y += weather.wind.y * flake.speed * (0.6 + 0.4 * weather.stormLevel) * dt
        // Snow moves away from the cursor: within REPEL_R px, pushed outward, stronger the closer it is.
        const dx = flake.x - cursor.x
        const dy = flake.y - cursor.y
        const d2 = dx * dx + dy * dy
        if (d2 < REPEL_R2) {
          const push = ((REPEL_R2 - d2) / REPEL_R2) * REPEL_FORCE * dt
          const d = Math.sqrt(d2) + 1
          flake.x += (dx / d) * push
          flake.y += (dy / d) * push
        }
        if (flake.y > height + 20 || flake.x > width + 50) {
          Object.assign(flake, spawn(flake.layer, false))
          // Re-enter from the top, or the left edge when the wind carried it out the side.
          if (Math.random() < 0.3) {
            flake.x = -20
            flake.y = Math.random() * height
          }
        }
      }
      render(now / 1000)
      frame = requestAnimationFrame(draw)
    }

    const onPointer = (event: PointerEvent) => {
      pointer.tx = event.clientX / width - 0.5
      pointer.ty = event.clientY / height - 0.5
      cursor.x = event.clientX
      cursor.y = event.clientY
    }
    const onPointerLeave = () => {
      cursor.x = cursor.y = -9999
    }
    const onVisibility = () => {
      running = !document.hidden && !isStormPaused()
      cancelAnimationFrame(frame)
      if (running && animate) {
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    // Pause storm: freeze on the current frame; resume picks up from where the flakes are.
    const stopPauseWatch = onStormPause(onVisibility)
    if (animate) {
      running = !isStormPaused()
      if (running) frame = requestAnimationFrame(draw)
      document.addEventListener('visibilitychange', onVisibility)
      if (finePointer) {
        window.addEventListener('pointermove', onPointer, { passive: true })
        document.documentElement.addEventListener('pointerleave', onPointerLeave)
      }
    }
    return () => {
      running = false
      cancelAnimationFrame(frame)
      stopPauseWatch()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [animate])

  return <canvas ref={ref} className="atmosphere__canvas" />
}
