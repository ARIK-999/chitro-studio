// FFmpeg argument builder (pure; used by the Electron main process and the MCP server).
import { getAsset, projectDuration } from './project'
import type { ExportSettings, Project } from './types'

export interface EncoderDef {
  id: string
  label: string
  codec: 'h264' | 'hevc' | 'av1' | 'prores' | 'vp9' | 'gif'
  hardware: boolean
  container: 'mp4' | 'mov' | 'webm' | 'gif'
  /** ffmpeg encoder name */
  ffmpeg: string
}

export const ENCODERS: EncoderDef[] = [
  { id: 'h264_nvenc', label: 'H.264 · NVIDIA NVENC', codec: 'h264', hardware: true, container: 'mp4', ffmpeg: 'h264_nvenc' },
  { id: 'hevc_nvenc', label: 'HEVC / H.265 · NVIDIA NVENC', codec: 'hevc', hardware: true, container: 'mp4', ffmpeg: 'hevc_nvenc' },
  { id: 'av1_nvenc', label: 'AV1 · NVIDIA NVENC (RTX 40/50)', codec: 'av1', hardware: true, container: 'mp4', ffmpeg: 'av1_nvenc' },
  { id: 'libx264', label: 'H.264 · x264 (CPU)', codec: 'h264', hardware: false, container: 'mp4', ffmpeg: 'libx264' },
  { id: 'libx265', label: 'HEVC · x265 (CPU)', codec: 'hevc', hardware: false, container: 'mp4', ffmpeg: 'libx265' },
  { id: 'libsvtav1', label: 'AV1 · SVT-AV1 (CPU)', codec: 'av1', hardware: false, container: 'mp4', ffmpeg: 'libsvtav1' },
  { id: 'prores_ks', label: 'Apple ProRes 422 HQ (.mov)', codec: 'prores', hardware: false, container: 'mov', ffmpeg: 'prores_ks' },
  { id: 'libvpx-vp9', label: 'VP9 (.webm)', codec: 'vp9', hardware: false, container: 'webm', ffmpeg: 'libvpx-vp9' },
  { id: 'gif', label: 'Animated GIF', codec: 'gif', hardware: false, container: 'gif', ffmpeg: 'gif' }
]

export const ENCODER_MAP: Record<string, EncoderDef> = Object.fromEntries(ENCODERS.map((e) => [e.id, e]))

const Q = { draft: 0, balanced: 1, high: 2, max: 3 } as const

function videoCodecArgs(enc: EncoderDef, quality: ExportSettings['quality']): string[] {
  const q = Q[quality] ?? 1
  switch (enc.id) {
    case 'h264_nvenc':
    case 'hevc_nvenc':
    case 'av1_nvenc': {
      const preset = ['p1', 'p4', 'p6', 'p7'][q]
      const cq = enc.id === 'av1_nvenc' ? [36, 30, 25, 20][q] : [30, 24, 20, 16][q]
      const a = ['-c:v', enc.ffmpeg, '-preset', preset, '-tune', 'hq', '-rc', 'vbr', '-cq', String(cq), '-b:v', '0',
        '-spatial-aq', '1', '-pix_fmt', 'yuv420p']
      if (enc.id !== 'av1_nvenc') a.push('-temporal-aq', '1', '-bf', '3')
      if (enc.id === 'h264_nvenc') a.push('-profile:v', 'high')
      if (enc.id === 'hevc_nvenc') a.push('-tag:v', 'hvc1')
      return a
    }
    case 'libx264':
      return ['-c:v', 'libx264', '-preset', ['veryfast', 'medium', 'slow', 'slower'][q], '-crf', String([28, 22, 18, 15][q]), '-pix_fmt', 'yuv420p']
    case 'libx265':
      return ['-c:v', 'libx265', '-preset', ['veryfast', 'medium', 'slow', 'slower'][q], '-crf', String([30, 25, 21, 18][q]), '-pix_fmt', 'yuv420p', '-tag:v', 'hvc1']
    case 'libsvtav1':
      return ['-c:v', 'libsvtav1', '-preset', String([10, 8, 6, 4][q]), '-crf', String([40, 32, 27, 22][q]), '-pix_fmt', 'yuv420p']
    case 'prores_ks':
      return ['-c:v', 'prores_ks', '-profile:v', String([0, 2, 3, 3][q]), '-pix_fmt', 'yuv422p10le', '-vendor', 'apl0']
    case 'libvpx-vp9':
      return ['-c:v', 'libvpx-vp9', '-crf', String([40, 32, 28, 22][q]), '-b:v', '0', '-row-mt', '1', '-deadline', q === 0 ? 'realtime' : 'good', '-cpu-used', String([8, 3, 2, 1][q]), '-pix_fmt', 'yuv420p']
    case 'gif':
      return []
  }
  return ['-c:v', enc.ffmpeg]
}

function atempoChain(speed: number): string[] {
  const out: string[] = []
  let s = speed
  while (s > 2) { out.push('atempo=2'); s /= 2 }
  while (s < 0.5) { out.push('atempo=0.5'); s /= 0.5 }
  if (Math.abs(s - 1) > 1e-3) out.push(`atempo=${s.toFixed(4)}`)
  return out
}

export interface BuiltArgs {
  args: string[]
  width: number
  height: number
  fps: number
  start: number
  end: number
  frames: number
}

/**
 * Build ffmpeg args. Video frames are fed as raw RGBA on stdin (pipe:0);
 * audio is mixed from the source files directly by ffmpeg.
 */
export function buildFfmpegArgs(project: Project, s: ExportSettings): BuiltArgs {
  const enc = ENCODER_MAP[s.encoder] ?? ENCODER_MAP.libx264
  const width = (s.width ?? project.width) & ~1
  const height = (s.height ?? project.height) & ~1
  const fps = s.fps ?? project.fps
  const start = Math.max(0, s.start ?? 0)
  const end = Math.max(start + 1 / fps, s.end ?? (projectDuration(project) || 1))
  const frames = Math.max(1, Math.round((end - start) * fps))
  const dur = frames / fps

  const args: string[] = ['-y', '-hide_banner', '-loglevel', 'error', '-stats',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${width}x${height}`, '-r', String(fps), '-i', 'pipe:0']

  // ---- audio sources ----
  const filters: string[] = []
  const labels: string[] = []
  let inputIndex = 1
  if (enc.container !== 'gif') {
    for (const track of project.tracks) {
      if (track.muted) continue
      for (const clip of track.clips) {
        if (clip.type !== 'media') continue
        const asset = getAsset(project, clip.assetId)
        if (!asset) continue
        if (asset.type === 'image') continue
        if (asset.type === 'video' && asset.hasAudio === false) continue
        const cs = clip.start, ce = clip.start + clip.duration
        const segStart = Math.max(cs, start), segEnd = Math.min(ce, end)
        if (segEnd - segStart < 0.01) continue
        const srcStart = clip.inPoint + (segStart - cs) * clip.speed
        const srcDur = (segEnd - segStart) * clip.speed
        args.push('-i', asset.path)
        const chain = [
          `atrim=start=${srcStart.toFixed(4)}:duration=${srcDur.toFixed(4)}`,
          'asetpts=PTS-STARTPTS',
          ...atempoChain(clip.speed),
          `volume=${clip.volume.toFixed(3)}`
        ]
        if (clip.fadeIn > 0 && segStart === cs) chain.push(`afade=t=in:st=0:d=${clip.fadeIn}`)
        if (clip.fadeOut > 0 && segEnd === ce) chain.push(`afade=t=out:st=${Math.max(0, segEnd - segStart - clip.fadeOut).toFixed(4)}:d=${clip.fadeOut}`)
        const delay = Math.round((segStart - start) * 1000)
        chain.push(`adelay=${delay}|${delay}`, 'aformat=sample_rates=48000:channel_layouts=stereo')
        const label = `a${inputIndex}`
        filters.push(`[${inputIndex}:a]${chain.join(',')}[${label}]`)
        labels.push(`[${label}]`)
        inputIndex++
      }
    }
  }

  if (enc.container === 'gif') {
    const gifFps = Math.min(fps, 20)
    args.push('-filter_complex', `[0:v]fps=${gifFps},split[x][y];[x]palettegen=stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=4`)
  } else if (labels.length) {
    filters.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0:dropout_transition=0,atrim=duration=${dur.toFixed(4)}[aout]`)
    args.push('-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[aout]')
  } else {
    args.push('-map', '0:v')
  }

  args.push(...videoCodecArgs(enc, s.quality))
  if (enc.container !== 'gif' && labels.length) {
    if (enc.container === 'webm') args.push('-c:a', 'libopus', '-b:a', s.audioBitrate ?? '160k')
    else args.push('-c:a', 'aac', '-b:a', s.audioBitrate ?? '192k')
  }
  if (enc.container === 'mp4' || enc.container === 'mov') args.push('-movflags', '+faststart')
  args.push('-t', dur.toFixed(4), s.output)
  return { args, width, height, fps, start, end, frames }
}
