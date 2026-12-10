// Rasterises public/favicon.svg into the PNG/ICO set (apple-touch 180, manifest 192/512, favicon.ico 32).
// Single logo source: edit public/favicon.svg (or drop in the official mark) and re-run `npm run icons`.
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'

const svg = await readFile('public/favicon.svg')
const png = (size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer()
await writeFile('public/apple-touch-icon.png', await png(180))
await writeFile('public/icon-192.png', await png(192))
await writeFile('public/icon-512.png', await png(512))
// favicon.ico: one 32px PNG-in-ICO entry (supported by every current browser).
const p32 = await png(32)
const header = Buffer.alloc(22)
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4)
header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt16LE(1, 12); header.writeUInt16LE(32, 14)
header.writeUInt32LE(p32.length, 14 + 4); header.writeUInt32LE(22, 18)
await writeFile('public/favicon.ico', Buffer.concat([header, p32]))
console.log('icons written')
