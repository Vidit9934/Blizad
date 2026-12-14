// Post-build SEO audit: reads the pre-rendered HTML in dist/ the way a non-JS crawler would.
// Warns by default; `--strict` exits 1 (enable in the build once the report is clean).
import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'

const DIST = process.env.SEO_DIST ?? 'dist'
const MIN_BODY_WORDS = 120
const NOINDEX_ALLOWED = new Set(['/404'])

async function findPages(dir, base = '') {
  const pages = []
  for (const entry of await readdir(dir)) {
    const full = join(dir, entry)
    if ((await stat(full)).isDirectory()) pages.push(...(await findPages(full, `${base}/${entry}`)))
    else if (entry === 'index.html') pages.push(base || '/')
  }
  return pages
}

const first = (html, re) => html.match(re)?.[1]?.trim()
const all = (html, re) => [...html.matchAll(re)].map((match) => match[1])
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1]

const pages = (await findPages(DIST)).sort()
const known = new Set(pages)
const issues = []
const titles = new Map()
const descriptions = new Map()

for (const page of pages) {
  const html = await readFile(join(DIST, page === '/' ? '' : page, 'index.html'), 'utf8')
  const warn = (message) => issues.push(`${page}  ${message}`)

  const title = first(html, /<title[^>]*>([^<]*)<\/title>/)
  const metas = all(html, /(<meta [^>]*>)/g)
  const meta = (key, value) => metas.find((tag) => attr(tag, key) === value)
  const description = attr(meta('name', 'description') ?? '', 'content')
  const robots = attr(meta('name', 'robots') ?? '', 'content') ?? ''

  if (!title) warn('missing <title>')
  else titles.set(title, [...(titles.get(title) ?? []), page])
  if (!description) warn('missing meta description')
  else descriptions.set(description, [...(descriptions.get(description) ?? []), page])

  const canonical = first(html, /rel="canonical" href="([^"]*)"/)
  if (!canonical) warn('missing canonical')
  if (!meta('property', 'og:title') || !meta('property', 'og:image')) warn('missing Open Graph title/image')
  if (!meta('name', 'twitter:card')) warn('missing twitter:card')
  if (/noindex/.test(robots) && !NOINDEX_ALLOWED.has(page)) warn('unexpected noindex')

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length
  if (h1Count !== 1) warn(`expected 1 <h1>, found ${h1Count}`)

  for (const block of all(html, /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(block)
    } catch {
      warn('JSON-LD block is not valid JSON')
    }
  }

  // Visible text outside scripts/styles: catches pages whose copy only appears after JS runs.
  const body = html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  const words = body.split(/\s+/).filter(Boolean).length
  if (words < MIN_BODY_WORDS && !NOINDEX_ALLOWED.has(page)) warn(`only ${words} words in server HTML (floor ${MIN_BODY_WORDS})`)

  // Internal links must land on a built route (hash/query stripped, trailing slash normalised).
  for (const href of all(html, /<a [^>]*href="(\/[^"#?]*)/g)) {
    const target = href.length > 1 ? href.replace(/\/$/, '') : '/'
    if (/\.[a-z0-9]+$/i.test(target)) continue
    if (!known.has(target)) warn(`internal link to unbuilt route ${href}`)
  }
}

for (const [title, owners] of titles) if (owners.length > 1) issues.push(`duplicate <title> "${title}" on ${owners.join(', ')}`)
for (const [text, owners] of descriptions) if (owners.length > 1) issues.push(`duplicate description on ${owners.join(', ')}`)

console.log(`\nSEO audit: ${pages.length} pages, ${issues.length} issue(s)`)
for (const issue of issues) console.log(`  - ${issue}`)
if (process.argv.includes('--strict') && issues.length) process.exit(1)
