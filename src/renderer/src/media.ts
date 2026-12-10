import { getAsset, getPropValue, type Asset, type MediaProvider, type Project } from '@core/index'

export function mediaUrl(path: string) {
  return 'media://local/' + encodeURIComponent(path)
}

/**
 * Holds decoded media elements. Videos/audio get one element per clip (so the same
 * file can be used by several clips at once); images are shared per asset.
 */
export class MediaCache implements MediaProvider {
  private images = new Map<string, HTMLImageElement>()
  private videos = new Map<string, HTMLVideoElement>()
  private audios = new Map<string, HTMLAudioElement>()
  constructor(private opts: { muted: boolean }) {}

  image(asset: Asset): HTMLImageElement {
    let img = this.images.get(asset.id)
    if (!img) {
      img = new Image()
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      img.src = mediaUrl(asset.path)
      this.images.set(asset.id, img)
    }
    return img
  }

  video(asset: Asset, clipId: string): HTMLVideoElement {
    const key = clipId + '|' + asset.id
    let v = this.videos.get(key)
    if (!v) {
      v = document.createElement('video')
      v.crossOrigin = 'anonymous'
      v.preload = 'auto'
      v.playsInline = true
      v.muted = this.opts.muted
      v.src = mediaUrl(asset.path)
      this.videos.set(key, v)
    }
    return v
  }

  audio(asset: Asset, clipId: string): HTMLAudioElement {
    const key = clipId + '|' + asset.id
    let a = this.audios.get(key)
    if (!a) {
      a = new Audio()
      a.crossOrigin = 'anonymous'
      a.preload = 'auto'
      a.src = mediaUrl(asset.path)
      this.audios.set(key, a)
    }
    return a
  }

  get(asset: Asset, _st: number, clipId: string): CanvasImageSource | null {
    if (asset.type === 'image') {
      const img = this.image(asset)
      return img.complete && img.naturalWidth > 0 ? img : null
    }
    if (asset.type === 'video') {
      const v = this.video(asset, clipId)
      return v.readyState >= 2 ? v : null
    }
    return null
  }

  /** Make sure every image in the project is loaded (used before export). */
  async preloadImages(project: Project) {
    await Promise.all(project.assets.filter((a) => a.type === 'image').map((a) => {
      const img = this.image(a)
      return img.complete ? Promise.resolve() : new Promise<void>((res) => { img.onload = () => res(); img.onerror = () => res() })
    }))
  }

  /** Seek all video clips visible at t to their exact frame (export path). */
  async seekForFrame(project: Project, t: number) {
    const waits: Promise<void>[] = []
    for (const track of project.tracks) {
      if (track.kind !== 'video' || track.hidden) continue
      for (const clip of track.clips) {
        if (clip.type !== 'media' || t < clip.start || t >= clip.start + clip.duration) continue
        const asset = getAsset(project, clip.assetId)
        if (!asset || asset.type !== 'video') continue
        const v = this.video(asset, clip.id)
        const st = Math.min(Math.max(0, clip.inPoint + (t - clip.start) * clip.speed), Math.max(0, (asset.duration ?? 1e9) - 0.001))
        waits.push(seekVideo(v, st))
      }
    }
    await Promise.all(waits)
  }

  /** Drive real-time playback (preview): play/pause/sync media elements. */
  syncPlayback(project: Project, t: number, playing: boolean) {
    const active = new Set<string>()
    for (const track of project.tracks) {
      for (const clip of track.clips) {
        if (clip.type !== 'media') continue
        const asset = getAsset(project, clip.assetId)
        if (!asset || asset.type === 'image') continue
        const inside = t >= clip.start && t < clip.start + clip.duration
        const el: HTMLMediaElement = asset.type === 'video' ? this.video(asset, clip.id) : this.audio(asset, clip.id)
        const key = clip.id + '|' + asset.id
        if (!inside || (track.kind === 'video' && track.hidden && asset.type === 'video')) {
          if (!el.paused) el.pause()
          // keep paused video showing the right frame when scrubbing
          continue
        }
        active.add(key)
        const st = clip.inPoint + (t - clip.start) * clip.speed
        const lt = t - clip.start
        let vol = getPropValue(clip, 'volume', lt)
        if (clip.fadeIn > 0 && lt < clip.fadeIn) vol *= lt / clip.fadeIn
        if (clip.fadeOut > 0 && lt > clip.duration - clip.fadeOut) vol *= Math.max(0, (clip.duration - lt) / clip.fadeOut)
        el.muted = track.muted
        el.volume = Math.max(0, Math.min(1, vol))
        el.playbackRate = clip.speed
        if (playing) {
          if (Math.abs(el.currentTime - st) > 0.25) el.currentTime = st
          if (el.paused) el.play().catch(() => { /* autoplay or not ready */ })
        } else {
          if (!el.paused) el.pause()
          if (Math.abs(el.currentTime - st) > 0.02) el.currentTime = st
        }
      }
    }
    for (const [key, el] of [...this.videos, ...this.audios]) if (!active.has(key) && !el.paused) el.pause()
  }

  pauseAll() {
    for (const el of [...this.videos.values(), ...this.audios.values()]) el.pause()
  }

  dispose() {
    this.pauseAll()
    for (const el of [...this.videos.values(), ...this.audios.values()]) { el.removeAttribute('src'); el.load() }
    this.videos.clear(); this.audios.clear(); this.images.clear()
  }
}

function seekVideo(v: HTMLVideoElement, t: number): Promise<void> {
  return new Promise((resolve) => {
    const ready = () => {
      if (Math.abs(v.currentTime - t) < 0.0005 && v.readyState >= 2) return resolve()
      const done = () => { v.removeEventListener('seeked', done); clearTimeout(to); resolve() }
      const to = setTimeout(done, 3000)
      v.addEventListener('seeked', done)
      v.currentTime = t
    }
    if (v.readyState >= 1) ready()
    else v.addEventListener('loadedmetadata', ready, { once: true })
  })
}
