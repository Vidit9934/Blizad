// Photosensitivity + behaviour gate for the lightning (src/components/immersive/strike.ts, LightningLayer.tsx).
// Two tiers are counted separately: bolts (thin SVG line, gap >= 1.2s) and flashes (wide glow, gap >= 8s).
// Usage: QA_URL=http://localhost:4181 node scripts/qa-strikes.mjs [seconds=45]
import { chromium } from 'playwright'

const url = process.env.QA_URL || 'http://localhost:4181'
const seconds = Number(process.argv[2] || 45)
let failed = 0
const gate = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`)
  if (!ok) failed++
}
const gaps = (t) => t.slice(1).map((v, i) => v - t[i])
const hook = () => {
  window.__bolts = []
  window.__flashes = []
  window.__boltX = []
  const orig = Element.prototype.animate
  Element.prototype.animate = function (...args) {
    if (this.classList?.contains('atmosphere__flash')) window.__flashes.push(Math.round(performance.now()))
    if (this.tagName === 'g' && this.parentElement?.classList.contains('lightning') && args[0]?.length === 7) { window.__bolts.push(Math.round(performance.now())); const m = /^M([\d.-]+)/.exec(this.querySelector('path')?.getAttribute('d') ?? ''); window.__boltX.push(m ? Number(m[1]) : -1) }
    return orig.apply(this, args)
  }
}
const newPage = async (browser, path = '/', opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts })
  const page = await ctx.newPage()
  await page.addInitScript(hook)
  await page.goto(url + path, { waitUntil: 'networkidle' })
  return { page, ctx }
}
const counts = (page) => page.evaluate(() => [window.__bolts.length, window.__flashes.length])

const browser = await chromium.launch()

// 1. Ambient rhythm on the hero (full storm): frequent bolts, capped flashes.
{
  const { page, ctx } = await newPage(browser)
  await page.waitForTimeout(seconds * 1000)
  const bolts = await page.evaluate(() => window.__bolts)
  const flashes = await page.evaluate(() => window.__flashes)
  // v14 cadence: arrival at 2.6s, then one ambient strike every 9-16s (strike.ts ambientDelay).
  gate('bolts keep the v14 rhythm on the hero (arrival + one per 9-16s)', bolts.length >= 1 + Math.floor((seconds - 2.6) / 16), `${bolts.length} bolts in ${seconds}s`)
  gate('bolt gaps >= 1.2s', gaps(bolts).every((g) => g >= 1190), gaps(bolts).join(','))
  gate('flash gaps >= 8s', gaps(flashes).every((g) => g >= 7990), `${flashes.length} flashes, gaps ${gaps(flashes).join(',')}`)
  // With 9-16s gaps every ambient bolt may carry the flash; the cap (>= 8s) is what matters, checked above.
  gate('never more flashes than bolts', flashes.length <= bolts.length, `${flashes.length} flashes, ${bolts.length} bolts`)

  // Variety + layering: bolts come from different places, behind all content.
  const xs = await page.evaluate(() => window.__boltX)
  const bucket = (x) => Math.floor((x / 1440) * 6)
  const distinct = new Set(xs.map(bucket)).size
  const repeats = xs.slice(1).filter((x, i) => Math.abs(x - xs[i]) < 1440 * 0.05).length
  gate('bolts start from different places', distinct >= Math.min(3, xs.length) && repeats === 0, `${distinct} of 6 columns, ${repeats} near-repeats, x=${xs.map(Math.round).join(',')}`)
  const layer = await page.evaluate(() => {
    const svg = document.querySelector('.lightning')
    const main = document.querySelector('#main')
    const nav = document.querySelector('.nav')
    const root = svg?.closest('.atmosphere')
    const z = (el) => Number(getComputedStyle(el).zIndex) || 0
    return { inside: !!root, below: !!root && z(root) < z(main) && z(root) < z(nav), pe: getComputedStyle(svg).pointerEvents }
  })
  gate('bolt layer sits inside the background stack, below content and nav', layer.inside && layer.below, JSON.stringify(layer))

  // 2. Double click on the logo = one bolt; click right after a flash = bolt, no flash.
  await page.waitForFunction(() => { const t = window.__bolts; return performance.now() - t[t.length - 1] > 1500 }, null, { timeout: 30000 })
  const [b0, f0] = await counts(page)
  await page.evaluate(() => {
    const el = document.querySelector('.nav__brand')
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  })
  await page.waitForTimeout(300)
  const [b1] = await counts(page)
  gate('double click on logo = exactly one bolt', b1 - b0 === 1, `${b1 - b0} new`)
  await ctx.close()
}

// 3. Flash was recent, logo clicked: bolt still plays, flash does not.
{
  const { page, ctx } = await newPage(browser, '/contact')
  await page.waitForFunction(() => window.__flashes.length >= 1, null, { timeout: 15000 })
  await page.waitForTimeout(1600) // past the 1.2s bolt gap, well inside the 8s flash gap
  const [b0, f0] = await counts(page)
  await Promise.all([page.waitForURL((u) => new URL(u).pathname === '/', { timeout: 5000 }).catch(() => null), page.click('.nav__brand')])
  await page.waitForTimeout(400)
  const [b1, f1] = await counts(page)
  gate('logo click right after a flash still strikes (bolt)', b1 - b0 === 1, `${b1 - b0} bolts`)
  gate('...without a second flash', f1 - f0 === 0, `${f1 - f0} flashes`)
  gate('logo click still navigates home', new URL(page.url()).pathname === '/', page.url())
  gate('bolt layer never blocks clicks', await page.evaluate(() => getComputedStyle(document.querySelector('.lightning')).pointerEvents === 'none'))
  await ctx.close()
}

// 4. Typing in Ask: no ambient bolts.
{
  const { page, ctx } = await newPage(browser)
  await page.waitForTimeout(1500)
  await page.locator('#ask-hero').focus()
  const [b0] = await counts(page)
  await page.waitForTimeout(Math.min(seconds, 30) * 1000)
  const [b1] = await counts(page)
  gate('no ambient bolt while Ask is focused', b1 - b0 === 0, `${b1 - b0} bolts`)
  await ctx.close()
}

// 5. Reduced motion: nothing.
{
  const { page, ctx } = await newPage(browser, '/', { reducedMotion: 'reduce' })
  await page.waitForTimeout(Math.min(seconds, 20) * 1000)
  const [b, f] = await counts(page)
  gate('no bolts or flashes under reduced motion', b === 0 && f === 0, `${b} bolts, ${f} flashes`)
  await ctx.close()
}

await browser.close()
process.exit(failed ? 1 : 0)
