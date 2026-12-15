// One-off: renders each live build, saves gallery screenshots to public/builds/
// and dumps visible text to qa-output/builds/ (reference for copywriting).
// Run: npm run capture:builds   (needs `npx playwright install chromium` once)
//      node scripts/capture-builds.mjs --only=my-lifechoices   (one build, the others stay untouched)
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

/*
 * settle: ms to wait after load, for intro animations to finish (My Life Choices slides its hero in over a
 *   rock-and-river strip; a 2.5s wait caught it mid-transition).
 * hideFloaters: hide position:fixed widgets in the lower half (chat, WhatsApp, booking buttons) so they don't sit on
 *   the thumbnail. Found by position, not class names, which differ per site.
 */
const builds = [
  { id: 'tunefry', url: 'https://www.tunefry.com/home' },
  {
    id: 'my-lifechoices',
    url: 'https://www.my-lifechoices.com/',
    waitUntil: 'load', // it streams video, so the network never goes idle
    settle: 9000,
    hideFloaters: true,
  },
  { id: 'scdm-accelerator', url: 'https://scdm-accelerator.org/' },
]

const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
const todo = only ? builds.filter((b) => b.id === only) : builds
if (!todo.length) throw new Error(`no build with id "${only}"`)

await mkdir('public/builds', { recursive: true })
await mkdir('qa-output/builds', { recursive: true })

const browser = await chromium.launch()
for (const build of todo) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  try {
    await page.goto(build.url, { waitUntil: build.waitUntil ?? 'networkidle', timeout: 45_000 })
    await page.waitForTimeout(build.settle ?? 2500)
    if (build.hideFloaters) {
      await page.evaluate(() => {
        for (const el of document.querySelectorAll('body *')) {
          const s = getComputedStyle(el)
          if (s.position !== 'fixed' && s.position !== 'sticky') continue
          if (el.getBoundingClientRect().top > innerHeight / 2) el.style.setProperty('display', 'none', 'important')
        }
      })
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(600)
    await page.screenshot({ path: `public/builds/${build.id}.jpg`, type: 'jpeg', quality: 78 })
    const text = await page.evaluate(() => document.body.innerText)
    await writeFile(`qa-output/builds/${build.id}.txt`, text)
    console.log(`ok   ${build.id}`)
  } catch (error) {
    console.log(`fail ${build.id}: ${error.message.split('\n')[0]} — gallery falls back to a typographic panel`)
  } finally {
    await page.close()
  }
}
await browser.close()
