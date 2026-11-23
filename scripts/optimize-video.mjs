// media-src/video/** → public/media/video/** (H.264 + VP9 + WebP posters). Run: npm run media:video
// Originals in media-src/video/ are git-ignored and never shipped; only the outputs are committed.
// Stock footage (Pexels licence): illustration only, never presented as client work. See DESIGN.md "Stock footage".
//
//   node scripts/optimize-video.mjs            build everything
//   node scripts/optimize-video.mjs --sheets   also write 1-frame-per-second contact sheets to media-src/video/_sheets
//                                              (to pick windows and spot third-party marks by eye)
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import sharp from 'sharp'

const SRC = 'media-src/video'
const OUT = 'public/media/video'
const TMP = join(tmpdir(), 'blizad-video')
const SHEETS = process.argv.includes('--sheets')
/** `--only=network,crowd` rebuilds just those outputs (step names, backdrop names, or `wall`); default: everything. */
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',') ?? null
const want = (name) => !ONLY || ONLY.includes(name)

/**
 * Blitz Blue duotone, baked into pixels (never a CSS filter: DESIGN.md, filters on moving layers cost 20–30fps).
 * Greyscale + a little contrast, then a straight shadow→highlight map: black → #07070A (the ground), white → #7B93FF
 * (the text-on-dark tint). The brief's colorchannelmixer starting point mapped white to ~#3852FF and black to pure
 * #000, so it never sat on the ground; lutrgb gives exact end points.
 */
const DUOTONE = [
  'hue=s=0',
  // gamma lifts the mid-tones: these sources are night footage, and without it the band read as flat black
  'eq=contrast=1.12:brightness=0.02:gamma=1.45',
  'format=rgb24',
  "lutrgb=r='7+val*116/255':g='7+val*140/255':b='10+val*245/255'",
].join(',')

/** Blur boxes (x, y, w, h in output pixels) chained onto an existing filter: split → crop → boxblur → overlay. */
function withBlur(vf, boxes, label = 'b') {
  if (!boxes?.length) return vf
  let g = `${vf},split=${boxes.length + 1}[${label}0]${boxes.map((_, j) => `[${label}c${j}]`).join('')}`
  boxes.forEach((b, j) => {
    g += `;[${label}c${j}]crop=${b.w}:${b.h}:${b.x}:${b.y},boxblur=18:3[${label}k${j}];[${label}${j}][${label}k${j}]overlay=${b.x}:${b.y}`
    if (j < boxes.length - 1) g += `[${label}${j + 1}]`
  })
  return g
}

/**
 * Step clips. `start` (seconds) overrides the automatic window; `poster` (seconds into the source) overrides the
 * automatic frame. `late: true` picks the poster from the last 40% of the source (compound: the tulips are black
 * at the start).
 */
const STEPS = {
  pick: {},
  // the laptop's "ThinkPad" wordmark sits top right of the frame (960×540 output pixels): blurred, DESIGN.md Honesty
  plan: { blur: [{ x: 630, y: 215, w: 170, h: 90 }] },
  build: {},
  compound: { late: true },
}

/** Full-bleed section backdrops: duotone, seamless loop, 1600w. */
const BACKDROPS = {
  crowd: { seconds: 8 },
  // Ask Blizad / stack builder: nodes linking into one structure (Pexels 35004655)
  network: { seconds: 8 },
  // Marketplace shelf: a forward-moving corridor of light, the "aisle" (Pexels 31301243). The warehouse clip
  // 31751344 was tried and dropped: its only moving shots show a branded forklift and its driver.
  aisle: { seconds: 8 },
}
const BACKDROP_BUDGET = 1.8 * 1024 * 1024
const STEP_SECONDS = 6
const STEP_MP4_BUDGET = 900 * 1024

/**
 * Track-record wall: 3×2 mosaic of 640×360 tiles. `crop` is w:h:x:y in source pixels, applied before the tile
 * scale (zoom past UI chrome). `blur` boxes are in tile pixels (640×360) for marks a crop can't avoid.
 * Filled in after reading the contact sheets: no third-party logo may stay readable (DESIGN.md Honesty).
 */
const WALL = [
  { src: 'wall-1' },
  { src: 'wall-2' },
  { src: 'wall-3' },
  { src: 'wall-4', crop: '1920:860:0:0' }, // cut the app's bottom bar (home / search / + / heart)
  { src: 'wall-5' },
  { src: 'build' },
]
const WALL_SECONDS = 8
const WALL_FADE = 0.5
const WALL_BUDGET = 2.5 * 1024 * 1024

// ---------------------------------------------------------------------------------------------------------------

function findFfmpeg() {
  const onPath = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' })
  if (onPath.status === 0) return { ffmpeg: 'ffmpeg', ffprobe: 'ffprobe' }
  const root = join(process.env.LOCALAPPDATA ?? '', 'Microsoft/WinGet/Packages')
  if (existsSync(root)) {
    for (const pkg of readdirSync(root).filter((d) => d.startsWith('Gyan.FFmpeg'))) {
      const stack = [join(root, pkg)]
      while (stack.length) {
        const dir = stack.pop()
        for (const e of readdirSync(dir, { withFileTypes: true })) {
          const p = join(dir, e.name)
          if (e.isDirectory()) stack.push(p)
          else if (e.name === 'ffmpeg.exe' && dir.endsWith('bin')) return { ffmpeg: p, ffprobe: join(dir, 'ffprobe.exe') }
        }
      }
    }
  }
  throw new Error('ffmpeg not found on PATH or under %LOCALAPPDATA%/Microsoft/WinGet/Packages/Gyan.FFmpeg*')
}
const { ffmpeg, ffprobe } = findFfmpeg()

function run(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (r.status !== 0) throw new Error(`${bin} ${args.join(' ')}\n${r.stderr.slice(-2000)}`)
  return r
}
const ff = (args) => run(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args])
const duration = (file) => Number(run(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).stdout.trim())
const kb = (file) => Math.round(statSync(file).size / 1024)
const src = (name) => join(SRC, `${name}.mp4`)

/** Per-half-second luma (YAVG) and frame-to-frame change (YDIF), sampled at 2fps on a small copy. */
function profile(file) {
  const r = run(ffmpeg, ['-hide_banner', '-i', file, '-vf', 'fps=2,scale=160:-2,signalstats,metadata=print:file=-', '-an', '-f', 'null', '-'])
  const rows = []
  let cur = null
  for (const line of r.stdout.split('\n')) {
    const t = /pts_time:([\d.]+)/.exec(line)
    if (t) rows.push((cur = { t: Number(t[1]), yavg: 0, ydif: 0 }))
    const y = /lavfi\.signalstats\.YAVG=([\d.]+)/.exec(line)
    if (y && cur) cur.yavg = Number(y[1])
    const d = /lavfi\.signalstats\.YDIF=([\d.]+)/.exec(line)
    if (d && cur) cur.ydif = Number(d[1])
  }
  return rows
}

/** Best window = most light and most (but not frantic) motion. Returns the start second. */
function bestWindow(rows, seconds, total) {
  const n = Math.round(seconds * 2)
  if (rows.length <= n || total <= seconds) return 0
  const maxDif = Math.max(1, ...rows.map((r) => r.ydif))
  let best = { score: -1, start: 0 }
  for (let i = 0; i + n <= rows.length; i++) {
    const w = rows.slice(i, i + n)
    const light = w.reduce((s, r) => s + r.yavg, 0) / n / 255
    const motion = Math.min(1, (w.reduce((s, r) => s + r.ydif, 0) / n / maxDif) * 1.6)
    const score = light * 0.55 + motion * 0.45
    if (score > best.score && rows[i].t + seconds <= total) best = { score, start: rows[i].t }
  }
  return best.start
}

/** Brightest frame, optionally only from the last 40% of the source. */
function posterTime(rows, from, to) {
  const pool = rows.filter((r) => r.t >= from && r.t <= to)
  return (pool.length ? pool : rows).reduce((a, b) => (b.yavg > a.yavg ? b : a)).t
}

async function writeWebp(png, out, width) {
  await sharp(png).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile(out)
}

function encodeMp4(input, out, { start, seconds, vf, crf, budget }) {
  for (let q = crf; ; q += 2) {
    ff([...(start != null ? ['-ss', String(start)] : []), '-i', input, ...(seconds ? ['-t', String(seconds)] : []), '-vf', vf, '-r', '30', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(q), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out])
    if (!budget || statSync(out).size <= budget || q >= crf + 10) return q
  }
}
function encodeWebm(input, out, { start, seconds, vf, crf, budget }) {
  for (let q = crf; ; q += 3) {
    ff([...(start != null ? ['-ss', String(start)] : []), '-i', input, ...(seconds ? ['-t', String(seconds)] : []), '-vf', vf, '-r', '30', '-an', '-c:v', 'libvpx-vp9', '-crf', String(q), '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', out])
    if (!budget || statSync(out).size <= budget || q >= crf + 12) return q
  }
}

// ---------------------------------------------------------------------------------------------------------------

const needed = [
  ...new Set([...Object.keys(STEPS).filter(want), ...(want('wall') ? WALL.map((w) => w.src) : []), ...Object.keys(BACKDROPS).filter(want)]),
]
const missing = needed.filter((n) => !existsSync(src(n)))
if (missing.length) {
  console.error(`Missing source clips in ${SRC}/: ${missing.map((m) => `${m}.mp4`).join(', ')}`)
  console.error('Download them from the table in website-builder/design-skills/BLIZAD-V5-CLIENTS-PROOF-PROCESS-PROMPT.md.')
  process.exit(1)
}
await mkdir(OUT, { recursive: true })
await rm(TMP, { recursive: true, force: true })
await mkdir(TMP, { recursive: true })

const profiles = Object.fromEntries(needed.map((n) => [n, { rows: profile(src(n)), total: duration(src(n)) }]))

if (SHEETS) {
  const dir = join(SRC, '_sheets')
  await mkdir(dir, { recursive: true })
  for (const n of needed) {
    const cols = 6
    const rows = Math.ceil(Math.min(profiles[n].total, 36) / cols)
    // tile k (reading order, from 0) = second k of the source
    ff(['-i', src(n), '-vf', `fps=1,scale=320:-2,tile=${cols}x${rows}`, '-frames:v', '1', join(dir, `${n}.png`)])
  }
  console.log(`contact sheets → ${dir}`)
}

const report = []

// a) step clips
for (const [name, cfg] of Object.entries(STEPS)) {
  if (!want(name)) continue
  const { rows, total } = profiles[name]
  const start = cfg.start ?? bestWindow(rows, STEP_SECONDS, total)
  const scaled = 'scale=960:-2:flags=lanczos'
  const vf = withBlur(`${scaled},fps=30`, cfg.blur)
  const mp4 = join(OUT, `${name}.mp4`)
  const webm = join(OUT, `${name}.webm`)
  const crf = encodeMp4(src(name), mp4, { start, seconds: STEP_SECONDS, vf, crf: 27, budget: STEP_MP4_BUDGET })
  encodeWebm(src(name), webm, { start, seconds: STEP_SECONDS, vf, crf: 36 })

  // poster = the clip's own first frame would flash black on compound; pick the strongest frame in the window
  // (or late in the source for compound), so the poster→video swap reads as the same picture coming alive.
  const at = cfg.poster ?? (cfg.late ? posterTime(rows, total * 0.6, total - 0.2) : posterTime(rows, start, start + STEP_SECONDS))
  const png = join(TMP, `${name}.png`)
  const duo = join(TMP, `${name}-duo.png`)
  ff(['-ss', String(at), '-i', src(name), '-frames:v', '1', '-vf', withBlur(scaled, cfg.blur), png])
  ff(['-ss', String(at), '-i', src(name), '-frames:v', '1', '-vf', `${withBlur(scaled, cfg.blur)},${DUOTONE}`, duo])
  await writeWebp(png, join(OUT, `${name}.webp`), 960)
  await writeWebp(duo, join(OUT, `${name}-duo.webp`), 960)
  report.push({ file: `${name}.mp4`, kb: kb(mp4), crf, window: `${start.toFixed(1)}–${(start + STEP_SECONDS).toFixed(1)}s`, budgetOk: statSync(mp4).size <= STEP_MP4_BUDGET })
  report.push({ file: `${name}.webm`, kb: kb(webm) })
  report.push({ file: `${name}.webp`, kb: kb(join(OUT, `${name}.webp`)), poster: `${at.toFixed(1)}s` })
  report.push({ file: `${name}-duo.webp`, kb: kb(join(OUT, `${name}-duo.webp`)) })
}

// b) the wall: 6 tiles → 1920×720, duotone, seamless 8s loop (last 0.5s crossfades into the first)
if (want('wall')) {
  const need = WALL_SECONDS + WALL_FADE
  const inputs = []
  const chains = []
  WALL.forEach((tile, i) => {
    const { rows, total } = profiles[tile.src]
    const start = tile.start ?? (total > need ? bestWindow(rows, need, total) : 0)
    inputs.push(...(total < need + start ? ['-stream_loop', '-1'] : []), '-ss', String(start), '-t', String(need), '-i', src(tile.src))
    let c = `[${i}:v]fps=30,${tile.crop ? `crop=${tile.crop},` : ''}scale=640:360:force_original_aspect_ratio=increase:flags=lanczos,crop=640:360,setsar=1`
    if (tile.blur?.length) {
      // blur each box in place: split → crop the box → heavy boxblur → overlay back
      const parts = tile.blur.map((_, j) => `[t${i}b${j}]`).join('')
      c += `,split=${tile.blur.length + 1}[t${i}base]${parts};`
      let base = `[t${i}base]`
      tile.blur.forEach((b, j) => {
        c += `[t${i}b${j}]crop=${b.w}:${b.h}:${b.x}:${b.y},boxblur=20:3[t${i}bb${j}];${base}[t${i}bb${j}]overlay=${b.x}:${b.y}`
        base = `[t${i}o${j}]`
        c += j === tile.blur.length - 1 ? `[v${i}]` : `${base};`
      })
    } else c += `[v${i}]`
    chains.push(c)
  })
  const stack = `${WALL.map((_, i) => `[v${i}]`).join('')}xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0,${DUOTONE},format=yuv420p,split[ma][mb]`
  const loop = `[ma]trim=${WALL_FADE}:${need},setpts=PTS-STARTPTS[a];[mb]trim=0:${WALL_FADE},setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=${WALL_FADE}:offset=${WALL_SECONDS - WALL_FADE},format=yuv420p[out]`
  const master = join(TMP, 'wall-master.mp4')
  ff([...inputs, '-filter_complex', [...chains, stack, loop].join(';'), '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', master])

  const mp4 = join(OUT, 'wall.mp4')
  const webm = join(OUT, 'wall.webm')
  const crf = encodeMp4(master, mp4, { vf: 'null', crf: 28, budget: WALL_BUDGET })
  const crfW = encodeWebm(master, webm, { vf: 'null', crf: 40, budget: WALL_BUDGET })
  const png = join(TMP, 'wall.png')
  ff(['-ss', '2', '-i', master, '-frames:v', '1', png])
  await writeWebp(png, join(OUT, 'wall-poster.webp'), 1920)
  await writeWebp(png, join(OUT, 'wall-poster-960.webp'), 960)
  report.push({ file: 'wall.mp4', kb: kb(mp4), crf, budgetOk: statSync(mp4).size <= WALL_BUDGET })
  report.push({ file: 'wall.webm', kb: kb(webm), crf: crfW, budgetOk: statSync(webm).size <= WALL_BUDGET })
  report.push({ file: 'wall-poster.webp', kb: kb(join(OUT, 'wall-poster.webp')) })
  report.push({ file: 'wall-poster-960.webp', kb: kb(join(OUT, 'wall-poster-960.webp')) })
  // keep 5 frames for the scrim contrast check (scripts read them from TMP)
  for (const t of [0.5, 2, 4, 6, 7.75]) ff(['-ss', String(t), '-i', master, '-frames:v', '1', join(TMP, `wall-frame-${t}.png`)])
}

// c) section backdrops: duotone, 1600w, seamless loop (last 0.5s crossfades into the first)
for (const [name, cfg] of Object.entries(BACKDROPS)) {
  if (!want(name)) continue
  const { rows, total } = profiles[name]
  const need = cfg.seconds + WALL_FADE
  const start = cfg.start ?? (total > need ? bestWindow(rows, need, total) : 0)
  const master = join(TMP, `${name}-master.mp4`)
  const graph =
    `[0:v]fps=30,scale=1600:-2:flags=lanczos,${DUOTONE},format=yuv420p,split[ma][mb];` +
    `[ma]trim=${WALL_FADE}:${need},setpts=PTS-STARTPTS[a];[mb]trim=0:${WALL_FADE},setpts=PTS-STARTPTS[b];` +
    `[a][b]xfade=transition=fade:duration=${WALL_FADE}:offset=${cfg.seconds - WALL_FADE},format=yuv420p[out]`
  ff(['-ss', String(start), '-t', String(need), '-i', src(name), '-filter_complex', graph, '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', master])
  const mp4 = join(OUT, `${name}.mp4`)
  const webm = join(OUT, `${name}.webm`)
  const crf = encodeMp4(master, mp4, { vf: 'null', crf: 29, budget: BACKDROP_BUDGET })
  const crfW = encodeWebm(master, webm, { vf: 'null', crf: 40, budget: BACKDROP_BUDGET })
  const png = join(TMP, `${name}.png`)
  ff(['-ss', '2', '-i', master, '-frames:v', '1', png])
  await writeWebp(png, join(OUT, `${name}-poster.webp`), 1600)
  await writeWebp(png, join(OUT, `${name}-poster-960.webp`), 960)
  report.push({ file: `${name}.mp4`, kb: kb(mp4), crf, window: `${start.toFixed(1)}s +${cfg.seconds}s`, budgetOk: statSync(mp4).size <= BACKDROP_BUDGET })
  report.push({ file: `${name}.webm`, kb: kb(webm), crf: crfW, budgetOk: statSync(webm).size <= BACKDROP_BUDGET })
  report.push({ file: `${name}-poster.webp`, kb: kb(join(OUT, `${name}-poster.webp`)) })
  report.push({ file: `${name}-poster-960.webp`, kb: kb(join(OUT, `${name}-poster-960.webp`)) })
}

console.table(report)
console.log(`total: ${report.reduce((s, r) => s + r.kb, 0)} KB → ${OUT}/   (contrast frames: ${TMP})`)
const over = report.filter((r) => r.budgetOk === false)
if (over.length) {
  console.error(`Over budget: ${over.map((r) => r.file).join(', ')}`)
  process.exit(1)
}
