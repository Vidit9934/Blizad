// media-src/** → public/media/** (webp + avif, sized per folder). Run: npm run media
// Originals in media-src/ are not shipped; only the generated files in public/media/ are.
import sharp from 'sharp'
import { readdir, mkdir, readFile } from 'node:fs/promises'
import { join, parse } from 'node:path'

// Client avatars: opaque square artwork is used as-is. A logo that is not square or has transparency (Migrato's white
// wordmark, Enabled Technologies) is centred on a solid plate with 18% padding on every side, so it reads the same on
// the roster, the reveal card and the hero stack. The plate follows `logoOnDark` in src/content/clients.ts (one source of truth):
// the navy `--midnight-raised` plate when the artwork is light, white when it is dark. Only the plate and padding change, never the logo.
const PLATE = { dark: '#11223a', light: '#ffffff' }
const PAD = 0.18
const logoOnDark = {}
for (const m of (await readFile('src/content/clients.ts', 'utf8')).matchAll(/id: '([^']+)'[^\n]*?logoOnDark: (true|false)/g)) logoOnDark[m[1]] = m[2] === 'true'

const RULES = {
  clients: { square: 256, widths: [256], formats: ['webp'] },
  offerings: { width: 640, height: 400, widths: [640], formats: ['webp'] },
  campaigns: { widths: [1080, 720], formats: ['avif', 'webp'] },
  founders: { widths: [1200, 600], formats: ['avif', 'webp'] },
  work: { widths: [1600, 800], formats: ['avif', 'webp'] },
}

// `npm run media -- --only=clients` regenerates one folder without touching the others.
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
let count = 0
for (const [dir, rule] of Object.entries(RULES)) {
  if (only && dir !== only) continue
  const src = join('media-src', dir)
  const out = join('public/media', dir)
  let files = []
  try {
    files = await readdir(src)
  } catch {
    continue
  }
  files = files.filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
  if (!files.length) continue
  await mkdir(out, { recursive: true })
  for (const f of files) {
    const { name } = parse(f)
    for (const w of rule.widths) {
      let img = sharp(join(src, f)).rotate()
      if (rule.square) {
        const meta = await sharp(join(src, f)).metadata()
        const { isOpaque } = await sharp(join(src, f)).stats()
        if (meta.width === meta.height && isOpaque) {
          img = img.resize(rule.square, rule.square, { fit: 'cover' })
        } else {
          if (!(name in logoOnDark)) throw new Error(`clients/${name}: no logoOnDark flag in src/content/clients.ts, cannot pick a plate`)
          const box = Math.round(rule.square * (1 - 2 * PAD))
          const mark = await img.resize(box, box, { fit: 'inside' }).png().toBuffer()
          img = sharp({ create: { width: rule.square, height: rule.square, channels: 4, background: logoOnDark[name] ? PLATE.dark : PLATE.light } })
            .composite([{ input: mark, gravity: 'centre' }])
        }
      } else if (rule.height) {
        img = img.resize(rule.width, rule.height, { fit: 'cover', position: 'attention' })
      } else {
        img = img.resize({ width: w, withoutEnlargement: true })
      }
      for (const fmt of rule.formats) {
        const suffix = rule.widths.length > 1 ? `-${w}` : ''
        await img
          .clone()
          .toFormat(fmt, { quality: fmt === 'avif' ? 50 : 78 })
          .toFile(join(out, `${name}${suffix}.${fmt}`))
        count++
      }
    }
  }
}
console.log(`media optimised: ${count} files`)
