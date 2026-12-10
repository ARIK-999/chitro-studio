// Node-only helpers shared by Electron main and the MCP server: ffmpeg discovery, probing, library scan.
import { spawn, spawnSync } from 'child_process'
import { existsSync, readdirSync, statSync, readFileSync } from 'fs'
import { basename, extname, join } from 'path'
import { uid } from './project'
import type { Asset, AssetType, LibraryCategory } from './types'

export const VIDEO_EXT = ['.mp4', '.mov', '.mkv', '.webm', '.avi', '.m4v']
export const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.bmp']
export const AUDIO_EXT = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.opus']

export function assetTypeFromPath(p: string): AssetType | undefined {
  const e = extname(p).toLowerCase()
  if (VIDEO_EXT.includes(e)) return 'video'
  if (IMAGE_EXT.includes(e)) return 'image'
  if (AUDIO_EXT.includes(e)) return 'audio'
  return undefined
}

let ffmpegCache: string | undefined
export function ffmpegPath(override?: string): string {
  if (override && existsSync(override)) return override
  if (process.env.CHITRO_FFMPEG && existsSync(process.env.CHITRO_FFMPEG)) return process.env.CHITRO_FFMPEG
  if (ffmpegCache) return ffmpegCache
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['ffmpeg'], { encoding: 'utf8' })
  ffmpegCache = r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : 'ffmpeg'
  return ffmpegCache
}

export function ffprobePath(override?: string): string {
  const ff = ffmpegPath(override)
  const probe = ff.replace(/ffmpeg(\.exe)?$/i, (_m, ext) => `ffprobe${ext ?? ''}`)
  return existsSync(probe) ? probe : 'ffprobe'
}

function svgSize(path: string): { width?: number; height?: number } {
  try {
    const s = readFileSync(path, 'utf8').slice(0, 2000)
    const vb = s.match(/viewBox\s*=\s*"([\d.\-\s,]+)"/)
    const w = s.match(/<svg[^>]*\swidth\s*=\s*"([\d.]+)/)
    const h = s.match(/<svg[^>]*\sheight\s*=\s*"([\d.]+)/)
    if (w && h) return { width: parseFloat(w[1]), height: parseFloat(h[1]) }
    if (vb) {
      const p = vb[1].trim().split(/[\s,]+/).map(Number)
      return { width: p[2], height: p[3] }
    }
  } catch { /* ignore */ }
  return { width: 512, height: 512 }
}

export interface ProbeResult { duration?: number; width?: number; height?: number; hasAudio: boolean; hasVideo: boolean }

export function probeMedia(path: string, ffOverride?: string): ProbeResult {
  if (extname(path).toLowerCase() === '.svg') return { ...svgSize(path), hasAudio: false, hasVideo: true }
  const r = spawnSync(ffprobePath(ffOverride), ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', path], { encoding: 'utf8' })
  if (r.status !== 0) return { hasAudio: false, hasVideo: false }
  const j = JSON.parse(r.stdout)
  const v = (j.streams ?? []).find((s: { codec_type: string }) => s.codec_type === 'video')
  const a = (j.streams ?? []).find((s: { codec_type: string }) => s.codec_type === 'audio')
  let width = v?.width, height = v?.height
  const rot = Number(v?.side_data_list?.find((d: { rotation?: number }) => d.rotation !== undefined)?.rotation ?? v?.tags?.rotate ?? 0)
  if (Math.abs(rot) === 90 || Math.abs(rot) === 270) [width, height] = [height, width]
  const duration = parseFloat(j.format?.duration ?? v?.duration ?? a?.duration ?? '0') || undefined
  return { duration, width, height, hasAudio: !!a, hasVideo: !!v }
}

export function assetFromFile(path: string, category: LibraryCategory = 'imported', ffOverride?: string): Asset | undefined {
  const type = assetTypeFromPath(path)
  if (!type) return
  const info = probeMedia(path, ffOverride)
  const isStill = type === 'image'
  return {
    id: uid('ast'),
    type,
    name: basename(path, extname(path)),
    path,
    duration: isStill ? undefined : info.duration,
    width: info.width,
    height: info.height,
    hasAudio: type === 'audio' ? true : type === 'video' ? info.hasAudio : false,
    category
  }
}

export const LIBRARY_CATEGORIES: LibraryCategory[] = ['characters', 'environments', 'sfx', 'audio', 'elements']

export interface LibraryItem { category: LibraryCategory; name: string; path: string; type: AssetType; tags: string[] }

/** Scan library root(s) + dedicated live-synced category folders (e.g. SFX, Background Music). */
export function scanLibrary(
  roots: string[],
  extraDirs: { dir: string; category: LibraryCategory }[] = []
): LibraryItem[] {
  const out: LibraryItem[] = []
  const seen = new Set<string>()
  const walk = (dir: string, cat: LibraryCategory, tags: string[]) => {
    if (!existsSync(dir)) return
    let entries: string[] = []
    try { entries = readdirSync(dir) } catch { return }
    for (const name of entries) {
      const full = join(dir, name)
      let st
      try { st = statSync(full) } catch { continue }
      if (st.isDirectory()) walk(full, cat, [...tags, name])
      else {
        const type = assetTypeFromPath(full)
        if (type) {
          const itemName = basename(name, extname(name))
          const dedupKey = `${cat}::${itemName.toLowerCase()}`
          if (seen.has(dedupKey)) continue
          seen.add(dedupKey)
          out.push({ category: cat, name: itemName, path: full, type, tags })
        }
      }
    }
  }
  // Scan user live-synced folders FIRST so user files take priority
  for (const ex of extraDirs) {
    walk(ex.dir, ex.category, ['local-sync'])
  }
  for (const root of roots) {
    if (!existsSync(root)) continue
    for (const cat of LIBRARY_CATEGORIES) {
      const d = join(root, cat)
      if (existsSync(d)) walk(d, cat, [])
    }
  }
  return out
}

export interface EncoderSupport { id: string; available: boolean }

/** Detect which encoders work on this machine (NVENC needs a real test encode). */
export async function detectEncoders(ids: string[], ffOverride?: string): Promise<EncoderSupport[]> {
  const ff = ffmpegPath(ffOverride)
  const list = spawnSync(ff, ['-hide_banner', '-encoders'], { encoding: 'utf8' }).stdout ?? ''
  const res: EncoderSupport[] = []
  for (const id of ids) {
    const compiled = id === 'gif' || new RegExp(`\\s${id.replace(/[-]/g, '\\-')}\\s`).test(list)
    if (!compiled) { res.push({ id, available: false }); continue }
    if (id.endsWith('_nvenc')) {
      const ok = await new Promise<boolean>((resolve) => {
        const p = spawn(ff, ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=256x256:d=0.2', '-c:v', id, '-f', 'null', '-'])
        p.on('close', (code) => resolve(code === 0))
        p.on('error', () => resolve(false))
      })
      res.push({ id, available: ok })
    } else res.push({ id, available: true })
  }
  return res
}

/** Audio peaks for waveform drawing (peaksPerSecond values in 0..1). */
export function audioPeaks(path: string, peaksPerSecond = 50, ffOverride?: string): Promise<number[]> {
  return new Promise((resolve) => {
    const rate = 8000
    const p = spawn(ffmpegPath(ffOverride), ['-v', 'error', '-i', path, '-ac', '1', '-ar', String(rate), '-f', 's16le', '-'])
    const chunks: Buffer[] = []
    p.stdout.on('data', (d: Buffer) => chunks.push(d))
    p.on('error', () => resolve([]))
    p.on('close', () => {
      const buf = Buffer.concat(chunks)
      const samples = buf.length / 2
      const per = Math.max(1, Math.floor(rate / peaksPerSecond))
      const out: number[] = []
      for (let i = 0; i < samples; i += per) {
        let m = 0
        for (let j = i; j < Math.min(samples, i + per); j++) m = Math.max(m, Math.abs(buf.readInt16LE(j * 2)))
        out.push(m / 32768)
      }
      resolve(out)
    })
  })
}
