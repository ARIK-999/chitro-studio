import { useEffect, useRef, useState } from 'react'
import {
  clipCorners, findClip, pointInClip, projectDuration, renderFrame, visibleClips, writeProp
} from '@core/index'
import { MediaCache } from '../media'
import { useStore } from '../store'
import { I } from './Icons'
import { fmtTime, useT, useTx } from './ui'

export function PreviewCanvas() {
  const t = useT()
  const x = useTx()
  const { project, playhead, playing, loop, selectedClipId, setPlayhead, setPlaying, setLoop, select, mutate } = useStore()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const mediaRef = useRef<MediaCache | null>(null)
  const [stageSize, setStageSize] = useState({ w: 800, h: 450 })
  const [viewZoom, setViewZoom] = useState<'fit' | number>('fit')
  const [guides, setGuides] = useState(false)
  const guidesRef = useRef(false)
  guidesRef.current = guides

  if (!mediaRef.current) mediaRef.current = new MediaCache({ muted: false })

  useEffect(() => () => mediaRef.current?.dispose(), [])

  // Resize observer on stage
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect
      if (r) setStageSize({ w: r.width, h: r.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const fitFactor = Math.max(0.05, Math.min((stageSize.w - 32) / project.width, (stageSize.h - 32) / project.height))
  const scale = viewZoom === 'fit' ? fitFactor : fitFactor * viewZoom
  const dispW = Math.max(1, Math.round(project.width * scale))
  const dispH = Math.max(1, Math.round(project.height * scale))

  // Playback loop
  useEffect(() => {
    if (!playing) {
      mediaRef.current?.syncPlayback(project, playhead, false)
      return
    }
    let last = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      const st = useStore.getState()
      const dur = Math.max(1, projectDuration(st.project))
      const next = st.playhead + dt
      if (next >= dur && st.loop) {
        st.setPlayhead(0)
        raf = requestAnimationFrame(tick)
        return
      }
      if (next >= dur) {
        st.setPlayhead(dur)
        st.setPlaying(false)
        mediaRef.current?.pauseAll()
        return
      }
      st.setPlayhead(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  // Continuous render loop (ensures image loads and video frame seeks paint immediately)
  useEffect(() => {
    let raf = 0
    const draw = () => {
      const canvas = canvasRef.current
      const overlay = overlayRef.current
      const st = useStore.getState()
      const media = mediaRef.current
      if (canvas && media) {
        const dpr = window.devicePixelRatio || 1
        const cw = Math.max(1, Math.round(dispW * dpr))
        const ch = Math.max(1, Math.round(dispH * dpr))
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw
          canvas.height = ch
        }
        media.syncPlayback(st.project, st.playhead, st.playing)
        const ctx = canvas.getContext('2d')
        if (ctx) renderFrame(ctx, st.project, st.playhead, media, { scale: cw / st.project.width })

        if (overlay) {
          if (overlay.width !== dispW || overlay.height !== dispH) {
            overlay.width = dispW
            overlay.height = dispH
          }
          const octx = overlay.getContext('2d')
          if (octx) {
            octx.clearRect(0, 0, dispW, dispH)
            if (guidesRef.current) {
              // rule-of-thirds, centre cross and 90% title-safe / 80% action-safe frames
              octx.save()
              octx.strokeStyle = 'rgba(255,255,255,0.35)'
              octx.lineWidth = 1
              octx.beginPath()
              for (const f of [1 / 3, 2 / 3]) {
                octx.moveTo(Math.round(dispW * f) + 0.5, 0); octx.lineTo(Math.round(dispW * f) + 0.5, dispH)
                octx.moveTo(0, Math.round(dispH * f) + 0.5); octx.lineTo(dispW, Math.round(dispH * f) + 0.5)
              }
              octx.stroke()
              octx.strokeStyle = 'rgba(245,183,64,0.55)'
              octx.setLineDash([4, 4])
              for (const f of [0.9, 0.8]) octx.strokeRect(dispW * (1 - f) / 2, dispH * (1 - f) / 2, dispW * f, dispH * f)
              octx.beginPath()
              octx.moveTo(dispW / 2, dispH / 2 - 8); octx.lineTo(dispW / 2, dispH / 2 + 8)
              octx.moveTo(dispW / 2 - 8, dispH / 2); octx.lineTo(dispW / 2 + 8, dispH / 2)
              octx.stroke()
              octx.restore()
            }
            if (st.selectedClipId) {
              const found = findClip(st.project, st.selectedClipId)
              if (found && !found.track.hidden && found.track.kind === 'video') {
                const c = found.clip
                if (st.playhead >= c.start && st.playhead < c.start + c.duration) {
                  const { pts } = clipCorners(octx, st.project, c, st.playhead)
                  const k = dispW / st.project.width
                  octx.save()
                  octx.strokeStyle = '#3d7eff'
                  octx.lineWidth = 1.5
                  octx.beginPath()
                  pts.forEach((p, i) => {
                    if (i === 0) octx.moveTo(p.x * k, p.y * k)
                    else octx.lineTo(p.x * k, p.y * k)
                  })
                  octx.closePath()
                  octx.stroke()
                  octx.fillStyle = '#ffffff'
                  for (const p of pts) {
                    octx.fillRect(p.x * k - 4, p.y * k - 4, 8, 8)
                    octx.strokeRect(p.x * k - 4, p.y * k - 4, 8, 8)
                  }
                  octx.restore()
                }
              }
            }
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [dispW, dispH])

  const toProjectCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return { px: 0, py: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      px: ((clientX - rect.left) / rect.width) * project.width,
      py: ((clientY - rect.top) / rect.height) * project.height
    }
  }

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { px, py } = toProjectCoords(e.clientX, e.clientY)

    // Check corner scale handle of selected clip first
    if (selectedClipId) {
      const found = findClip(project, selectedClipId)
      if (found && !found.track.locked && found.track.kind === 'video' && playhead >= found.clip.start && playhead < found.clip.start + found.clip.duration) {
        const { r, pts } = clipCorners(ctx, project, found.clip, playhead)
        const hitTol = 12 / scale
        const hitCorner = pts.find((p) => Math.hypot(p.x - px, p.y - py) <= hitTol)
        if (hitCorner) {
          const startDist = Math.max(4, Math.hypot(px - r.x, py - r.y))
          const lt = playhead - found.clip.start
          const startScale = found.clip.keyframes.scale?.length ? (r.sx / (found.clip.transform.scaleX || 1)) : found.clip.transform.scale
          const el = e.currentTarget
          el.setPointerCapture(e.pointerId)
          const onMove = (ev: PointerEvent) => {
            const cur = toProjectCoords(ev.clientX, ev.clientY)
            const dist = Math.max(2, Math.hypot(cur.px - r.x, cur.py - r.y))
            const nextScale = Math.max(0.02, +(startScale * (dist / startDist)).toFixed(4))
            mutate((p) => {
              const fc = findClip(p, found.clip.id)
              if (fc) writeProp(fc.clip, 'scale', lt, nextScale)
            }, `scale_${found.clip.id}`)
          }
          const onUp = () => {
            el.removeEventListener('pointermove', onMove)
            el.removeEventListener('pointerup', onUp)
          }
          el.addEventListener('pointermove', onMove)
          el.addEventListener('pointerup', onUp)
          return
        }
      }
    }

    // Hit-test topmost visible clip
    const vis = visibleClips(project, playhead)
    let hitId: string | null = null
    for (let i = vis.length - 1; i >= 0; i--) {
      if (pointInClip(ctx, project, vis[i], playhead, px, py)) {
        hitId = vis[i].id
        break
      }
    }
    select(hitId)
    if (!hitId) return

    const found = findClip(project, hitId)
    if (!found || found.track.locked) return
    const lt = playhead - found.clip.start
    const { r } = clipCorners(ctx, project, found.clip, playhead)
    const baseDx = r.x - px
    const baseDy = r.y - py
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const onMove = (ev: PointerEvent) => {
      const cur = toProjectCoords(ev.clientX, ev.clientY)
      let nx = Math.round(cur.px + baseDx)
      let ny = Math.round(cur.py + baseDy)
      if (!ev.altKey) {
        if (Math.abs(nx - project.width / 2) < 12) nx = project.width / 2
        if (Math.abs(ny - project.height / 2) < 12) ny = project.height / 2
      }
      mutate((p) => {
        const fc = findClip(p, hitId!)
        if (fc) {
          writeProp(fc.clip, 'x', lt, nx)
          writeProp(fc.clip, 'y', lt, ny)
        }
      }, `move_${hitId}`)
    }
    const onUp = () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
  }

  const dur = projectDuration(project)

  return (
    <main className="center">
      <div className="stage" ref={stageRef} onPointerDown={(e) => { if (e.target === stageRef.current) select(null) }}>
        <div style={{ position: 'relative', width: dispW, height: dispH }}>
          <canvas
            ref={canvasRef}
            style={{ width: dispW, height: dispH }}
            onPointerDown={onCanvasPointerDown}
          />
          <canvas
            ref={overlayRef}
            style={{ position: 'absolute', left: 0, top: 0, width: dispW, height: dispH, pointerEvents: 'none' }}
          />
        </div>
      </div>

      <div className="transport">
        <span className="timecode">
          {fmtTime(playhead, project.fps)} / {fmtTime(dur, project.fps)}
        </span>

        <button className="btn ghost icon" onClick={() => { setPlaying(false); setPlayhead(0) }} title={x('Start (Home)')}>
          <I.skipBack />
        </button>
        <button className="btn ghost icon" onClick={() => { setPlaying(false); setPlayhead(Math.max(0, playhead - 1 / project.fps)) }} title={x('-1 Frame')}>
          <I.stepBack />
        </button>
        <button className="btn primary icon" onClick={() => setPlaying(!playing)} title={x('Play / Pause (Space)')}>
          {playing ? <I.pause /> : <I.play />}
        </button>
        <button className="btn ghost icon" onClick={() => { setPlaying(false); setPlayhead(playhead + 1 / project.fps) }} title={x('+1 Frame')}>
          <I.stepFwd />
        </button>
        <button className="btn ghost icon" onClick={() => { setPlaying(false); setPlayhead(dur) }} title={x('End')}>
          <I.skipFwd />
        </button>

        <button className={`btn icon ${loop ? 'active' : 'ghost'}`} onClick={() => setLoop(!loop)} title={x('Loop playback (Ctrl+L)')}>
          <I.loop />
        </button>

        <button className={`btn ${guides ? 'active' : 'ghost'}`} onClick={() => setGuides(!guides)} title={x('Show guides (safe area & thirds)')}>
          {x('Guides')}
        </button>

        <div className="spacer" />

        <span style={{ color: 'var(--muted)', fontSize: 11 }}>{project.width}×{project.height} · {project.fps}fps</span>
        <select
          className="input"
          style={{ width: 78, height: 24 }}
          value={viewZoom === 'fit' ? 'fit' : String(viewZoom)}
          onChange={(e) => setViewZoom(e.target.value === 'fit' ? 'fit' : Number(e.target.value))}
        >
          <option value="fit">{t('fit')}</option>
          <option value="0.5">50%</option>
          <option value="1">100%</option>
          <option value="1.5">150%</option>
          <option value="2">200%</option>
        </select>
      </div>
    </main>
  )
}
