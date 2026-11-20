// media-src/** → public/media/** (webp + avif, sized per folder). Run: npm run media
// Originals in media-src/ are not shipped; only the generated files in public/media/ are.
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import { join, parse } from 'node:path'

const RULES = {
  clients: { square: 256, widths: [256], formats: ['webp'] },
  offerings: { width: 640, height: 400, widths: [640], formats: ['webp'] },
  campaigns: { widths: [1080, 720], formats: ['avif', 'webp'] },
  founders: { widths: [1200, 600], formats: ['avif', 'webp'] },
  work: { widths: [1600, 800], formats: ['avif', 'webp'] },
}

let count = 0
for (const [dir, rule] of Object.entries(RULES)) {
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
        // pad non-square logos onto a square canvas filled with the image's dominant colour
        const { dominant } = await sharp(join(src, f)).stats()
        img = img.resize(rule.square, rule.square, { fit: 'contain', background: { ...dominant, alpha: 1 } })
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
