// Downloads every image the redesigned pages use from the Framer CDN into public/images/framer/.
// Run on a machine with internet access:  node scripts/fetch-framer-images.mjs
// Then set VITE_FRAMER_IMG_BASE=/images/framer/ in .env and rebuild.
import { mkdir, writeFile } from 'node:fs/promises'
import { FRAMER_FILES } from '../src/features/framer/images.js'

const out = new URL('../public/images/framer/', import.meta.url)
await mkdir(out, { recursive: true })
let ok = 0
for (const file of new Set(Object.values(FRAMER_FILES))) {
  const response = await fetch(`https://framerusercontent.com/images/${file}`)
  if (!response.ok) {
    console.warn(`skip ${file}: HTTP ${response.status}`)
    continue
  }
  await writeFile(new URL(file, out), Buffer.from(await response.arrayBuffer()))
  ok += 1
  console.log(`saved ${file}`)
}
console.log(`${ok} images saved to public/images/framer/`)
