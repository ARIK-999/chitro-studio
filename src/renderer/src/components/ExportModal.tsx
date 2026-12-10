import { useEffect, useRef, useState } from 'react'
import { ENCODERS, ENCODER_MAP, projectDuration, type EncoderDef, type ExportSettings } from '@core/index'
import { runExport, type ExportProgress } from '../exporter'
import { useStore } from '../store'
import { useT } from './ui'

interface EncoderWithSupport extends EncoderDef { available: boolean }

export function ExportModal() {
  const t = useT()
  const { project, exportOpen, setExportOpen } = useStore()
  const [encoders, setEncoders] = useState<EncoderWithSupport[]>(() => ENCODERS.map((e) => ({ ...e, available: true })))
  const [encoderId, setEncoderId] = useState('h264_nvenc')
  const [quality, setQuality] = useState<ExportSettings['quality']>('high')
  const [resScale, setResScale] = useState(1)
  const [fps, setFps] = useState(project.fps)
  const [outputPath, setOutputPath] = useState('')
  const [busy, setBusy] = useState(false)
  const [prog, setProg] = useState<ExportProgress | null>(null)
  const [doneInfo, setDoneInfo] = useState<{ ok: boolean; error?: string; elapsed: number } | null>(null)
  const cancelRef = useRef({ cancelled: false })

  useEffect(() => {
    if (!exportOpen) return
    setFps(project.fps)
    setDoneInfo(null)
    setProg(null)
    window.chitro.exporter.encoders().then((list: EncoderWithSupport[]) => {
      setEncoders(list)
      const cur = list.find((e) => e.id === encoderId && e.available)
      if (!cur) {
        const best = list.find((e) => e.hardware && e.available) ?? list.find((e) => e.available)
        if (best) setEncoderId(best.id)
      }
    })
  }, [exportOpen])

  if (!exportOpen) return null

  const enc = ENCODER_MAP[encoderId] ?? ENCODERS[0]
  const outW = (Math.round(project.width * resScale)) & ~1
  const outH = (Math.round(project.height * resScale)) & ~1
  const dur = Math.max(1, projectDuration(project))

  const pickOutput = async () => {
    const safeName = `${project.name.replace(/[^\w\-]+/g, '_') || 'video'}.${enc.container}`
    const picked = await window.chitro.exporter.pick(safeName, enc.container)
    if (picked) setOutputPath(picked)
    return picked
  }

  const startRender = async () => {
    let target = outputPath
    if (!target) {
      const picked = await pickOutput()
      if (!picked) return
      target = picked
    } else {
      // ensure matching extension
      target = target.replace(/\.[a-z0-9]+$/i, '') + '.' + enc.container
      setOutputPath(target)
    }

    setBusy(true)
    setDoneInfo(null)
    setProg({ frame: 0, frames: Math.max(1, Math.round(dur * fps)), fps: 0, elapsed: 0 })
    cancelRef.current = { cancelled: false }

    const res = await runExport(
      project,
      { output: target, encoder: encoderId, quality, width: outW, height: outH, fps },
      (p) => setProg(p),
      cancelRef.current
    )
    setBusy(false)
    setDoneInfo(res)
  }

  return (
    <div className="modal-back" onMouseDown={(e) => { if (!busy && e.target === e.currentTarget) setExportOpen(false) }}>
      <div className="modal">
        <div className="modal-head">{t('export')} — FFmpeg / NVIDIA NVENC</div>
        <div className="modal-body">
          <div className="field">
            <span>{t('encoder')}</span>
            <select className="input" disabled={busy} value={encoderId} onChange={(e) => setEncoderId(e.target.value)}>
              {encoders.map((e) => (
                <option key={e.id} value={e.id} disabled={!e.available}>
                  {e.label} {e.hardware ? `[GPU]` : '[CPU]'}{!e.available ? ` (${t('unavailable')})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <span>{t('quality')}</span>
            <select className="input" disabled={busy} value={quality} onChange={(e) => setQuality(e.target.value as ExportSettings['quality'])}>
              <option value="draft">{t('draft')} (Fastest / p1)</option>
              <option value="balanced">{t('balanced')} (p4)</option>
              <option value="high">{t('high')} (HQ / p6)</option>
              <option value="max">{t('max')} (Maximum / p7)</option>
            </select>
          </div>

          <div className="field">
            <span>{t('resolution')}</span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <select className="input" disabled={busy} value={String(resScale)} onChange={(e) => setResScale(Number(e.target.value))}>
                <option value="0.5">50% ({(project.width * 0.5) & ~1}×{(project.height * 0.5) & ~1})</option>
                <option value="1">100% ({project.width}×{project.height})</option>
                <option value="2">200% ({project.width * 2}×{project.height * 2})</option>
              </select>
            </div>
          </div>

          <div className="field">
            <span>{t('fps')}</span>
            <select className="input" disabled={busy} value={fps} onChange={(e) => setFps(Number(e.target.value))}>
              {[24, 25, 30, 50, 60].map((f) => <option key={f} value={f}>{f} fps</option>)}
            </select>
          </div>

          <div className="field">
            <span>{t('output')}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <input className="input" disabled={busy} value={outputPath} onChange={(e) => setOutputPath(e.target.value)} placeholder={`video.${enc.container}`} />
              <button className="btn" disabled={busy} onClick={pickOutput}>{t('choose')}</button>
            </div>
          </div>

          {prog && (
            <div style={{ marginTop: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 11.5, color: 'var(--text-2)' }}>
                <span>{busy ? t('rendering') : doneInfo?.ok ? t('done') : 'Stopped'} — {prog.frame}/{prog.frames} {t('frames')}</span>
                <span>{prog.fps.toFixed(1)} fps · {prog.elapsed.toFixed(1)}s</span>
              </div>
              <div className="progress">
                <div style={{ width: `${Math.min(100, (prog.frame / Math.max(1, prog.frames)) * 100)}%` }} />
              </div>
            </div>
          )}

          {doneInfo && !doneInfo.ok && doneInfo.error && (
            <div className="err">{doneInfo.error}</div>
          )}
          {doneInfo?.ok && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
              <span style={{ color: 'var(--text-2)' }}>
                {t('done')} ({(doneInfo.elapsed / 1000).toFixed(2)}s)
              </span>
              <button className="btn" onClick={() => window.chitro.shell.show(outputPath)}>{t('showInFolder')}</button>
            </div>
          )}
        </div>

        <div className="modal-foot">
          {busy ? (
            <button className="btn" onClick={() => { cancelRef.current.cancelled = true }}>{t('cancel')}</button>
          ) : (
            <>
              <button className="btn" onClick={() => setExportOpen(false)}>{t('close')}</button>
              <button className="btn primary" onClick={startRender}>{t('render')}</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
