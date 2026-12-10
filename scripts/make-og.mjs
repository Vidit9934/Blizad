// Renders public/og.png (1200x630, <200KB) from the brand mark + wordmark with the self-hosted Hubot Sans/Mona Sans.
// Run `npm run og` after changing the logo (public/favicon.svg) or the tagline.
import { chromium } from 'playwright'
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'

// Fonts are inlined as data URIs: a page set via setContent() cannot load file:// URLs.
const font = async (f) => `data:font/woff2;base64,${(await readFile(`public/fonts/${f}`)).toString('base64')}`
const [hubotUrl, monaUrl] = await Promise.all([font('hubot-sans-latin-wdth-wght.woff2'), font('mona-sans-latin-wdth-wght.woff2')])
const frame = 'M80 20 H40 Q20 20 20 40 V80 Q20 100 40 100 H80 Q100 100 100 80 V68'
const strike = 'M104 12 L56 64 H80 L62 98 L108 44 H84 Z'
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Hubot;src:url(${hubotUrl});font-weight:200 900;font-stretch:75% 125%}
@font-face{font-family:Mona;src:url(${monaUrl});font-weight:200 900;font-stretch:75% 125%}
html,body{margin:0;width:1200px;height:630px;background:#0B1626;overflow:hidden}
.wrap{position:relative;width:1200px;height:630px;display:flex;align-items:center;gap:56px;padding:0 120px;box-sizing:border-box;
 background:radial-gradient(60% 90% at 85% 15%,rgba(10,124,255,.35),transparent 70%),radial-gradient(50% 70% at 10% 100%,rgba(0,217,255,.14),transparent 70%),#0B1626}
svg{width:230px;height:230px;flex:none}
h1{margin:0;font:850 170px/1 Hubot;font-stretch:80%;letter-spacing:0;color:#fff}
p{margin:18px 0 0;font:500 40px/1.2 Mona;color:#93A6BF}
.rule{position:absolute;left:120px;right:120px;bottom:70px;height:2px;background:linear-gradient(90deg,#0A7CFF,#00D9FF)}
</style><div class="wrap"><svg viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A7CFF"/><stop offset="1" stop-color="#00D9FF"/></linearGradient></defs>
<path d="${frame}" fill="none" stroke="url(#g)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="${strike}" fill="url(#g)" stroke="url(#g)" stroke-width="4" stroke-linejoin="round"/></svg>
<div><h1>BlizAd</h1><p>Built for momentum.</p></div><div class="rule"></div></div>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(async () => { await document.fonts.load('850 100px Hubot'); await document.fonts.load('500 40px Mona') })
const raw = await page.screenshot({ type: 'png' })
await browser.close()
const out = await sharp(raw).png({ palette: true, quality: 85, effort: 10 }).toBuffer()
await writeFile('public/og.png', out)
console.log(`og.png ${Math.round(out.length / 1024)} KB`)
