// Downloads the images and videos the redesigned pages use into public/images/ and public/videos/,
// removes the ones that are no longer used, and (optionally) updates their names in
// src/features/framer/images.js first.
//
//   node scripts/fetch-framer-images.mjs
//       download everything listed in images.js, delete files it downloaded earlier that are no longer listed
//
//   node scripts/fetch-framer-images.mjs --set heroPoster=<new file name or Framer image URL>
//   node scripts/fetch-framer-images.mjs --set video:career/hero.mp4=<Framer video URL>
//       write the new name/URL into images.js, then download + clean up (repeat --set for several)
//
// Run it on a computer with internet access. Only files this script saved (listed in
// public/images/.downloaded.json) are ever deleted; your own images are never touched.
import { mkdir, readFile, readdir, writeFile, rm, rename } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const imagesJs = new URL('src/features/framer/images.js', root)
const imagesDir = new URL('public/images/', root)
const videosDir = new URL('public/videos/', root)
const manifestFile = new URL('.downloaded.json', imagesDir)
// Where the hero videos are downloaded from (saved as public/videos/<page>/<file>). Change with `--set video:<name>=<url>`.
const VIDEO_SOURCES = {
  'home/hero.mp4': 'https://framerusercontent.com/assets/PYFiFkHFWeGiF7hSwqmB29HQE.mp4',
  'home/glance.mp4': 'https://framerusercontent.com/assets/M0WOEWjYm7E86vvCORbNtPnD0DQ.mp4',
  'about/hero.mp4': 'https://framerusercontent.com/assets/qjP09sUoiMdkkr3sGGH8Tundc4.mp4',
  'culture/hero.mp4': 'https://framerusercontent.com/assets/6yMsPeldGv4kOFVMu3RDDXYQOzM.mp4',
  'career/hero.mp4': 'https://framerusercontent.com/assets/bPYsKEmaZi27Ws6CeHufIJo6OEk.mp4',
}
const scriptFile = new URL(import.meta.url)
const CDN = (process.env.FRAMER_CDN ?? 'https://framerusercontent.com').replace(/\/$/, '')

const baseName = (value) => value.split('?')[0].split('/').pop()

// 1) Apply --set changes to images.js.
const args = process.argv.slice(2)
const sets = []
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--set' && args[i + 1]) sets.push(args[(i += 1)])
}
if (sets.length) {
  let source = await readFile(imagesJs, 'utf8')
  for (const item of sets) {
    const eq = item.indexOf('=')
    if (eq < 1) { console.warn(`ignored "${item}" (use name=value)`); continue }
    const key = item.slice(0, eq).trim()
    const value = item.slice(eq + 1).trim()
    if (key.startsWith('video:')) {
      const name = key.slice(6)
      if (!(name in VIDEO_SOURCES)) { console.warn(`unknown video "${name}"`); continue }
      VIDEO_SOURCES[name] = value
      let me = await readFile(scriptFile, 'utf8')
      me = me.replace(new RegExp(`('${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}':\\s*')[^']*(')`), `$1${value}$2`)
      await writeFile(scriptFile, me)
      console.log(`video ${name} -> ${value}`)
    } else {
      const re = new RegExp(`(\\n\\s*${key}:\\s*')[^']*(')`)
      if (!re.test(source)) { console.warn(`unknown image "${key}"`); continue }
      source = source.replace(re, `$1${baseName(value)}$2`)
      console.log(`images.js: ${key} -> ${baseName(value)}`)
    }
  }
  await writeFile(imagesJs, source)
}

// 2) Read the (possibly updated) lists. A query string forces a fresh copy of the module.
const { FRAMER_FILES, FRAMER_FOLDERS } = await import(`${imagesJs.href}?t=${Date.now()}`)

async function download(url, target) {
  const response = await fetch(url)
  if (!response.ok) { console.warn(`skip ${baseName(url)}: HTTP ${response.status}`); return false }
  await mkdir(new URL('.', target), { recursive: true })
  const data = Buffer.from(await response.arrayBuffer())
  // Windows can refuse a write (file open in the dev server / antivirus / OneDrive): retry, then replace via a temp file, never abort the run.
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      try { await writeFile(target, data) } catch {
        const tmp = new URL(`${baseName(url)}.tmp`, new URL('.', target))
        await writeFile(tmp, data)
        await rm(target, { force: true })
        await rename(tmp, target)
      }
      console.log(`saved ${target.pathname.split('/public/')[1]}`)
      return true
    } catch (error) {
      if (attempt === 4) { console.warn(`could not save ${baseName(url)} (${error.code ?? error.message}) - close the dev server / pause antivirus or OneDrive and run again`); return existsSync(target) }
      await new Promise((r) => setTimeout(r, 400 * attempt))
    }
  }
  return false
}

// 3) Download images into public/images/<page>/ and videos into public/videos/<page>/.
const pathOf = (name) => `${FRAMER_FOLDERS[name] ?? 'shared'}/${FRAMER_FILES[name]}`
const wantedImages = new Set(Object.keys(FRAMER_FILES).map(pathOf))
// Every other image/video used anywhere on the Framer pages (scripts/framer-assets.json): saved as your own copy too.
let archive = {}
try { archive = JSON.parse(await readFile(new URL('scripts/framer-assets.json', root), 'utf8')) } catch { /* optional */ }
const archiveVideos = []
for (const [page, files] of Object.entries(archive)) {
  for (const file of files) {
    if (file.endsWith('.mp4')) archiveVideos.push([`${page}/${file}`, file])
    else wantedImages.add(`${page}/${file}`)
  }
}
const savedImages = new Set()
for (const rel of wantedImages) {
  if (await download(`${CDN}/images/${rel.split('/').pop()}`, new URL(rel, imagesDir))) savedImages.add(rel)
}
const savedVideos = []
for (const [rel, file] of archiveVideos) if (await download(`${CDN}/assets/${file}`, new URL(rel, videosDir))) savedVideos.push(rel)
for (const [rel, url] of Object.entries(VIDEO_SOURCES)) {
  if (await download(url.replace('https://framerusercontent.com', CDN), new URL(rel, videosDir))) savedVideos.push(rel)
}

// 4) Make public/images/<page>/ and public/videos/ exactly match the latest list: everything else in those
//    folders is deleted (old copies, renamed files). Your own folders (companies, footer, hero, placeholders) are never touched.
const MANAGED = ['home', 'about', 'career', 'culture', 'contact', 'shared']
async function prune(dir, keep) {
  let removed = 0
  let entries = []
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { return 0 }
  for (const entry of entries) {
    const full = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir)
    if (entry.isDirectory()) removed += await prune(full, keep)
    else if (!keep.has(full.pathname)) { await rm(full, { force: true }); removed += 1; console.log(`deleted old ${full.pathname.split('/public/')[1]}`) }
  }
  return removed
}
const keepImages = new Set([...savedImages].map((rel) => new URL(rel, imagesDir).pathname))
const keepVideos = new Set(savedVideos.map((rel) => new URL(rel, videosDir).pathname))
let removed = 0
for (const folder of MANAGED) removed += await prune(new URL(`${folder}/`, imagesDir), keepImages)
removed += await prune(videosDir, keepVideos)
// Files saved in the very first layout (straight into public/images/) are listed in the old manifest.
try {
  for (const file of JSON.parse(await readFile(manifestFile, 'utf8'))) if (!file.includes('/')) await rm(new URL(file, imagesDir), { force: true })
} catch { /* no old manifest */ }
await rm(manifestFile, { force: true })

const missing = [...wantedImages].filter((rel) => !savedImages.has(rel))
if (missing.length) console.warn(`\n${missing.length} image(s) could not be downloaded (not on Framer's CDN under that name):\n  ${missing.join('\n  ')}`)
console.log(`\ndone: ${savedImages.size}/${wantedImages.size} images, ${savedVideos.length} videos saved, ${removed} old files removed`)
