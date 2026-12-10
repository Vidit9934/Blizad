// Post-build: writes dist/sitemap.xml from the pre-rendered routes.
import { existsSync } from 'node:fs'
import { readdir, writeFile, stat, copyFile } from 'node:fs/promises'
import { join } from 'node:path'

const SITE = (process.env.VITE_SITE_URL ?? 'https://www.blizad.com').replace(/\/$/, '')
const EXCLUDE = new Set(['/404'])

async function findPages(dir, base = '') {
  const pages = []
  for (const entry of await readdir(dir)) {
    const full = join(dir, entry)
    if ((await stat(full)).isDirectory()) pages.push(...(await findPages(full, `${base}/${entry}`)))
    else if (entry === 'index.html') pages.push(base || '/')
  }
  return pages
}

const pages = (await findPages('dist')).filter((page) => !EXCLUDE.has(page)).sort()
const today = new Date().toISOString().slice(0, 10)
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${SITE}${page === '/' ? '/' : page}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
await writeFile('dist/sitemap.xml', xml)

// Vercel/Netlify/Cloudflare serve a custom 404 only from a root 404.html (with a 404 status).
const notFound = join('dist', '404', 'index.html')
if (existsSync(notFound)) {
  await copyFile(notFound, join('dist', '404.html'))
  console.log('404.html: copied from pre-rendered /404')
} else {
  console.warn('404.html: pre-rendered /404 not found, branded 404 will not be served')
}
console.log(`sitemap.xml: ${pages.length} URLs`)
