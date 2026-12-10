import { renderFrame, fontString, type ExportSettings, type Project } from '@core/index'
import { MediaCache } from './media'

export interface ExportProgress { frame: number; frames: number; fps: number; elapsed: number }

export async function ensureFonts(project: Project) {
  const loads: Promise<unknown>[] = []
  for (const tr of project.tracks) for (const c of tr.clips) if (c.text) loads.push(document.fonts.load(fontString(c.text), c.text.content || 'অ'))
  await Promise.all(loads).catch(() => undefined)
  await document.fonts.ready
}

/** Render project frames in the renderer and stream them to ffmpeg in the main process. */
export async function runExport(
  project: Project,
  settings: ExportSettings,
  onProgress: (p: ExportProgress) => void,
  signal: { cancelled: boolean }
): Promise<{ ok: boolean; error?: string; elapsed: number }> {
  const t0 = performance.now()
  const job = await window.chitro.exporter.start(project, settings)
  const { id, width, height, fps, start, frames } = job
  const canvas = new OffscreenCanvas(width, height)
  // Keep canvas GPU-accelerated (willReadFrequently: false) so CSS blur(), gradients & compositing run on the RTX GPU!
  const ctx = canvas.getContext('2d', { alpha: false })!
  const media = new MediaCache({ muted: true })
  try {
    await ensureFonts(project)
    await media.preloadImages(project)
    let pending: Promise<boolean> | null = null
    const scale = width / project.width
    for (let i = 0; i < frames; i++) {
      if (signal.cancelled) { await window.chitro.exporter.cancel(id); return { ok: false, error: 'cancelled', elapsed: performance.now() - t0 } }
      const t = start + i / fps
      await media.seekForFrame(project, t)
      renderFrame(ctx as unknown as CanvasRenderingContext2D, project, t, media, { scale })
      const data = ctx.getImageData(0, 0, width, height).data
      if (pending && !(await pending)) break
      pending = window.chitro.exporter.frame(id, new Uint8Array(data.buffer))
      if (i % 5 === 0 || i === frames - 1) {
        const elapsed = (performance.now() - t0) / 1000
        onProgress({ frame: i + 1, frames, fps: (i + 1) / Math.max(0.001, elapsed), elapsed })
      }
    }
    if (pending) await pending
    const res = await window.chitro.exporter.finish(id)
    return { ...res, elapsed: performance.now() - t0 }
  } catch (e) {
    await window.chitro.exporter.cancel(id)
    return { ok: false, error: String(e), elapsed: performance.now() - t0 }
  } finally {
    media.dispose()
  }
}

/** Render one frame of the project at time `t` to PNG bytes (File > Export current frame). */
export async function renderStill(project: Project, t: number): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(project.width, project.height)
  const ctx = canvas.getContext('2d', { alpha: false })!
  const media = new MediaCache({ muted: true })
  try {
    await ensureFonts(project)
    await media.preloadImages(project)
    await media.seekForFrame(project, t)
    renderFrame(ctx as unknown as CanvasRenderingContext2D, project, t, media, { scale: 1 })
    const blob = await canvas.convertToBlob({ type: 'image/png' })
    return new Uint8Array(await blob.arrayBuffer())
  } finally {
    media.dispose()
  }
}
