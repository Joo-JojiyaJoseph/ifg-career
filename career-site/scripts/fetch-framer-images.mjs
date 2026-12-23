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
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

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


// Anything bigger than this is shrunk while downloading (images with sharp, videos with ffmpeg; both are dev dependencies).
const MAX_BYTES = 1024 * 1024
const extOf = (name) => name.split('?')[0].split('.').pop().toLowerCase()
let sharpLib
let ffmpegBin
try { sharpLib = (await import('sharp')).default } catch { /* installed with `npm install` */ }
try { ffmpegBin = process.env.FFMPEG_PATH || (await import('ffmpeg-static')).default } catch { ffmpegBin = process.env.FFMPEG_PATH }
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`

async function shrinkImage(data, ext, name) {
  if (!sharpLib) { console.warn(`  ${name} is ${kb(data.length)} - run "npm install" so sharp can compress it`); return data }
  const meta = await sharpLib(data).metadata()
  let best = data
  for (const scale of [1, 0.85, 0.7, 0.55, 0.42, 0.32]) {
    for (const quality of ext === 'png' ? [80] : [82, 72, 62]) {
      let pipeline = sharpLib(data).rotate()
      if (scale < 1 && meta.width) pipeline = pipeline.resize({ width: Math.round(meta.width * scale), withoutEnlargement: true })
      if (ext === 'png') pipeline = pipeline.png({ palette: true, quality, compressionLevel: 9, effort: 8 })
      else if (ext === 'webp') pipeline = pipeline.webp({ quality, effort: 5 })
      else pipeline = pipeline.jpeg({ quality, mozjpeg: true })
      const out = await pipeline.toBuffer()
      if (out.length < best.length) best = out
      if (best.length <= MAX_BYTES) { console.log(`  compressed ${name}: ${kb(data.length)} -> ${kb(best.length)}`); return best }
    }
  }
  console.log(`  compressed ${name}: ${kb(data.length)} -> ${kb(best.length)} (smallest possible)`)
  return best
}

async function shrinkVideo(data, name) {
  if (!ffmpegBin) { console.warn(`  ${name} is ${kb(data.length)} - run "npm install" so ffmpeg can compress it`); return data }
  const dir = join(tmpdir(), `ifg-video-${process.pid}`)
  await mkdir(dir, { recursive: true })
  const input = join(dir, 'in.mp4')
  const output = join(dir, 'out.mp4')
  await writeFile(input, data)
  let best = data
  // Silent looping background videos: no audio, capped size/frame rate, then a higher CRF / smaller frame until it fits.
  for (const [width, crf] of [[1920, 27], [1600, 30], [1280, 30], [1280, 34], [960, 34], [960, 38], [720, 40], [640, 44]]) {
    const run = spawnSync(ffmpegBin, ['-y', '-i', input, '-an', '-vf', `scale='min(${width},iw)':-2,fps=24`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output], { stdio: 'ignore' })
    if (run.status !== 0 || !existsSync(output)) { console.warn(`  ffmpeg could not compress ${name}`); break }
    const out = await readFile(output)
    if (out.length < best.length) best = out
    if (best.length <= MAX_BYTES) break
  }
  await rm(dir, { recursive: true, force: true })
  console.log(`  compressed ${name}: ${kb(data.length)} -> ${kb(best.length)}${best.length > MAX_BYTES ? ' (still over 1 MB: the clip is long - shorten it in Framer)' : ''}`)
  return best
}

async function shrink(data, url) {
  const name = baseName(url)
  const ext = extOf(name)
  if (data.length <= MAX_BYTES) return data
  try {
    if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return await shrinkImage(data, ext, name)
    if (['mp4', 'webm', 'mov'].includes(ext)) return await shrinkVideo(data, name)
  } catch (error) { console.warn(`  could not compress ${name}: ${error.message}`) }
  return data
}

async function fetchWithRetry(url) {
  // Network hiccups (ECONNRESET, timeouts) are retried a few times instead of crashing the whole run.
  let lastError
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(120000) })
      if (!response.ok) return { response }
      return { response, buffer: Buffer.from(await response.arrayBuffer()) }
    } catch (error) {
      lastError = error
      await new Promise((r) => setTimeout(r, 800 * attempt))
    }
  }
  return { error: lastError }
}

async function download(url, target) {
  const { response, buffer, error } = await fetchWithRetry(url)
  if (error) {
    console.warn(`skip ${baseName(url)}: ${error.cause?.code ?? error.message} (network problem - run the script again)`)
    return existsSync(target)
  }
  if (!response.ok) { console.warn(`skip ${baseName(url)}: HTTP ${response.status}`); return false }
  await mkdir(new URL('.', target), { recursive: true })
  const data = await shrink(buffer, url)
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
