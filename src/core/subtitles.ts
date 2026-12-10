// Subtitle export (.srt / .vtt) built from the project's subtitle (or text) clips.
import type { Project } from './types'

export interface SubtitleCue { start: number; end: number; text: string }

/**
 * Cues come from clips with role "subtitle"; if the project has none (hand-made captions),
 * every text clip is used instead. Hidden tracks are skipped. Result is sorted by start time.
 */
export function buildSubtitleCues(p: Project): SubtitleCue[] {
  const collect = (onlySubtitle: boolean) => {
    const cues: SubtitleCue[] = []
    for (const tr of p.tracks) {
      if (tr.hidden || tr.kind !== 'video') continue
      for (const c of tr.clips) {
        if (c.type !== 'text' || !c.text) continue
        if (onlySubtitle && c.role !== 'subtitle') continue
        const text = c.text.content.replace(/\r/g, '').trim()
        if (text) cues.push({ start: c.start, end: c.start + c.duration, text })
      }
    }
    return cues
  }
  const sub = collect(true)
  return (sub.length ? sub : collect(false)).sort((a, b) => a.start - b.start || a.end - b.end)
}

function stamp(t: number, sep: ',' | '.'): string {
  const total = Math.max(0, Math.round(t * 1000))
  const ms = total % 1000
  const s = Math.floor(total / 1000) % 60
  const m = Math.floor(total / 60000) % 60
  const h = Math.floor(total / 3600000)
  const pad = (n: number, w = 2) => String(n).padStart(w, '0')
  return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ms, 3)}`
}

export function toSrt(cues: SubtitleCue[]): string {
  return cues.map((c, i) => `${i + 1}\n${stamp(c.start, ',')} --> ${stamp(c.end, ',')}\n${c.text}\n`).join('\n')
}

export function toVtt(cues: SubtitleCue[]): string {
  return 'WEBVTT\n\n' + cues.map((c) => `${stamp(c.start, '.')} --> ${stamp(c.end, '.')}\n${c.text}\n`).join('\n')
}
