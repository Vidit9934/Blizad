// Lists every unconfirmed claim in src/content so nothing ships unverified by accident.
// Warns by default; `--strict` exits 1 (use in the launch pipeline once real details are in).
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const dir = 'src/content'
const found = []
for (const file of await readdir(dir)) {
  const lines = (await readFile(`${dir}/${file}`, 'utf8')).split('\n')
  lines.forEach((line, index) => {
    const isComment = /^\s*(\*|\/\/)/.test(line)
    if (!isComment && /confirmed:\s*false/.test(line)) found.push(`${dir}/${file}:${index + 1}  ${line.trim().slice(0, 110)}`)
    if (/portrait:\s*null/.test(line)) found.push(`${dir}/${file}:${index + 1}  founder portrait missing`)
  })
}
found.push('src/components/BoltMark.tsx  bolt mark redrawn from the brand board; replace with the official vector')

// Placeholder badges are hidden in production, so scan the built output for fake contact data.
const BAD = [/0000000000/, /00000 00000/, /blizad\.in\/(?!llms)/]
async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== 'media') await scan(full)
    } else if (/\.(html|xml|txt|js|webmanifest)$/.test(entry.name)) {
      const text = await readFile(full, 'utf8')
      for (const re of BAD) if (re.test(text)) found.push(`${full}  built output matches ${re}`)
    }
  }
}
if (existsSync('dist')) await scan('dist')

console.log(`\nUnconfirmed before launch (${found.length}):`)
for (const item of found) console.log(`  - ${item}`)
if (process.argv.includes('--strict') && found.length) process.exit(1)
