// Renders public/og.png (1200x630, <200KB) from the brand mark + wordmark with the self-hosted Sora/Inter.
// The mark path is imported as text from src/components/BoltMark.tsx so the card never drifts from the app's logo.
// Run `npm run og` after changing the logo (public/favicon.svg) or the tagline.
import { chromium } from 'playwright'
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'

// Fonts are inlined as data URIs: a page set via setContent() cannot load file:// URLs.
const font = async (f) => `data:font/woff2;base64,${(await readFile(`public/fonts/${f}`)).toString('base64')}`
const [soraUrl, interUrl] = await Promise.all([font('sora-latin-wght.woff2'), font('inter-latin-wght.woff2')])
const markSrc = await readFile('src/components/BoltMark.tsx', 'utf8')
const markPath = /MARK_PATH =\s*'([^']+)'/.exec(markSrc)[1]
const markViewBox = /MARK_VIEWBOX = '([^']+)'/.exec(markSrc)[1]
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Sora;src:url(${soraUrl});font-weight:100 800}
@font-face{font-family:Inter;src:url(${interUrl});font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0B1626;overflow:hidden}
.wrap{position:relative;width:1200px;height:630px;display:flex;align-items:center;gap:56px;padding:0 120px;box-sizing:border-box;
 background:radial-gradient(60% 90% at 85% 15%,rgba(10,124,255,.35),transparent 70%),radial-gradient(50% 70% at 10% 100%,rgba(0,217,255,.14),transparent 70%),#0B1626}
svg{width:230px;height:230px;flex:none}
h1{margin:0;font:700 150px/1 Sora;letter-spacing:-.02em;color:#fff}
p{margin:18px 0 0;font:500 40px/1.2 Inter;color:#9DB0C8}
.rule{position:absolute;left:120px;right:120px;bottom:70px;height:2px;background:linear-gradient(90deg,#0A7CFF,#00D9FF)}
</style><div class="wrap"><svg viewBox="${markViewBox}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#0A7CFF"/><stop offset="1" stop-color="#00D9FF"/></linearGradient></defs>
<path d="${markPath}" fill-rule="evenodd" fill="url(#g)"/></svg>
<div><h1>BlizAd</h1><p>Built for momentum.</p></div><div class="rule"></div></div>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(async () => { await document.fonts.load('700 100px Sora'); await document.fonts.load('500 40px Inter') })
const raw = await page.screenshot({ type: 'png' })
await browser.close()
const out = await sharp(raw).png({ palette: true, quality: 85, effort: 10 }).toBuffer()
await writeFile('public/og.png', out)
console.log(`og.png ${Math.round(out.length / 1024)} KB`)
