// Pure, UI-free editing helpers shared by the editor and covered by unit tests (scripts/test-core.mjs).
import { findClip, uid } from './project'
import type { Clip, Marker, Project } from './types'

const MIN_CLIP = 0.08

/**
 * Change the canvas size. Keeps every clip visually in the same relative place:
 * base position, keyframed position (x / y) and size (uniform scale) are all remapped.
 * (Resizing only the base x/y used to leave keyframed clips and oversized characters off-frame.)
 */
export function resizeProject(p: Project, width: number, height: number): void {
  if (width <= 0 || height <= 0 || (width === p.width && height === p.height)) return
  const rx = width / p.width
  const ry = height / p.height
  const rs = Math.min(rx, ry)
  p.width = width
  p.height = height
  for (const tr of p.tracks) {
    for (const c of tr.clips) {
      c.transform.x = Math.round(c.transform.x * rx)
      c.transform.y = Math.round(c.transform.y * ry)
      c.transform.scale = +(c.transform.scale * rs).toFixed(4)
      const kx = c.keyframes.x
      if (kx) for (const k of kx) k.v = Math.round(k.v * rx)
      const ky = c.keyframes.y
      if (ky) for (const k of ky) k.v = Math.round(k.v * ry)
      const ks = c.keyframes.scale
      if (ks) for (const k of ks) k.v = +(k.v * rs).toFixed(4)
      if (c.text && c.text.maxWidth > 0) c.text.maxWidth = Math.round(c.text.maxWidth * rx)
    }
  }
}

/** Remove a clip and close the gap it leaves on its track. Locked tracks are left untouched. */
export function rippleDelete(p: Project, clipId: string): boolean {
  const f = findClip(p, clipId)
  if (!f || f.track.locked) return false
  const { clip, track } = f
  const end = clip.start + clip.duration
  track.clips.splice(f.index, 1)
  for (const other of track.clips) {
    if (other.start >= end - 1e-6) other.start = Math.max(0, +(other.start - clip.duration).toFixed(4))
  }
  return true
}

/** Deep copy of a clip with a fresh id, placed at `start`. */
export function cloneClip(clip: Clip, start = clip.start): Clip {
  const copy = structuredClone(clip)
  copy.id = uid('clip')
  copy.start = Math.max(0, +start.toFixed(4))
  return copy
}

/**
 * Paste a copied clip onto a track at time `t`. Falls back to the first unlocked track of the
 * same kind if the requested track is missing, locked or of the wrong kind.
 */
export function pasteClip(p: Project, clip: Clip, trackId: string | undefined, t: number, isAudio: boolean): Clip | undefined {
  const want = isAudio ? 'audio' : 'video'
  const ok = (id?: string) => {
    const tr = p.tracks.find((x) => x.id === id)
    return tr && tr.kind === want && !tr.locked ? tr : undefined
  }
  const track = ok(trackId) ?? p.tracks.find((x) => x.kind === want && !x.locked)
  if (!track) return undefined
  const copy = cloneClip(clip, t)
  track.clips.push(copy)
  return copy
}

/** Trim a clip so it starts (or ends) at timeline time `t`. Returns false when the cut is invalid. */
export function trimClipTo(p: Project, clipId: string, t: number, edge: 'start' | 'end'): boolean {
  const f = findClip(p, clipId)
  if (!f || f.track.locked) return false
  const c = f.clip
  const end = c.start + c.duration
  if (edge === 'start') {
    if (t <= c.start + 1e-4 || t > end - MIN_CLIP) return false
    const delta = t - c.start
    c.start = +t.toFixed(4)
    c.duration = +(c.duration - delta).toFixed(4)
    c.inPoint = +(c.inPoint + delta * c.speed).toFixed(4)
  } else {
    if (t >= end - 1e-4 || t < c.start + MIN_CLIP) return false
    c.duration = +(t - c.start).toFixed(4)
  }
  return true
}

/** Move a clip one step forward (on top) or backward inside its track's draw order. */
export function moveClipLayer(p: Project, clipId: string, dir: 1 | -1): boolean {
  const f = findClip(p, clipId)
  if (!f || f.track.locked) return false
  const j = f.index + dir
  if (j < 0 || j >= f.track.clips.length) return false
  const arr = f.track.clips
  ;[arr[f.index], arr[j]] = [arr[j], arr[f.index]]
  return true
}

/** Sorted, de-duplicated times of every clip edge and marker (used for jump-to-next-edit). */
export function editPoints(p: Project): number[] {
  const set = new Set<number>([0])
  for (const m of p.markers) set.add(+m.t.toFixed(4))
  for (const tr of p.tracks) for (const c of tr.clips) { set.add(+c.start.toFixed(4)); set.add(+(c.start + c.duration).toFixed(4)) }
  return [...set].sort((a, b) => a - b)
}

export function nextEditPoint(p: Project, t: number): number | undefined {
  return editPoints(p).find((x) => x > t + 1e-3)
}

export function prevEditPoint(p: Project, t: number): number | undefined {
  const pts = editPoints(p)
  for (let i = pts.length - 1; i >= 0; i--) if (pts[i] < t - 1e-3) return pts[i]
  return undefined
}

export function sortedMarkers(p: Project): Marker[] {
  return [...p.markers].sort((a, b) => a.t - b.t)
}

/** Fit a zoom (px per second) so `duration` seconds fill `viewportPx`. */
export function zoomToFit(duration: number, viewportPx: number): number {
  if (!(duration > 0) || !(viewportPx > 0)) return 80
  return Math.max(8, Math.min(600, Math.floor((viewportPx - 24) / duration)))
}

/** Pack a track's clips end-to-end in time order, removing every gap (first clip keeps its start). Returns clips moved. */
export function closeGaps(p: Project, trackId: string): number {
  const tr = p.tracks.find((t) => t.id === trackId)
  if (!tr || tr.locked) return 0
  const sorted = [...tr.clips].sort((a, b) => a.start - b.start)
  let cursor = sorted[0]?.start ?? 0
  let moved = 0
  for (const c of sorted) {
    const next = +cursor.toFixed(4)
    if (Math.abs(c.start - next) > 1e-4 && c.start > next) { c.start = next; moved++ }
    cursor = Math.max(cursor, c.start + c.duration)
  }
  return moved
}

/** Move a track up (-1) or down (+1) in the stack. Tracks earlier in the list are drawn on top. */
export function moveTrack(p: Project, trackId: string, dir: 1 | -1): boolean {
  const i = p.tracks.findIndex((t) => t.id === trackId)
  const j = i + dir
  if (i < 0 || j < 0 || j >= p.tracks.length) return false
  ;[p.tracks[i], p.tracks[j]] = [p.tracks[j], p.tracks[i]]
  return true
}

/** Center a clip on the canvas horizontally, vertically or both. Keyframed axes are overwritten. */
export function centerClip(p: Project, clip: Clip, axis: 'x' | 'y' | 'both') {
  const set = (k: 'x' | 'y', v: number) => {
    clip.transform[k] = v
    const list = clip.keyframes[k]
    if (list) for (const kf of list) kf.v = v
  }
  if (axis !== 'y') set('x', p.width / 2)
  if (axis !== 'x') set('y', p.height / 2)
}
