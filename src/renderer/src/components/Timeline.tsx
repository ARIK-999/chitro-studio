import { useEffect, useRef, useState } from 'react'
import {
  allKeyframeTimes, createCharacterClip, createEnvironmentClip, createMediaClip, createPropClip, createShapeClip, createTextClip, createTrack,
  closeGaps, findClip, getAsset, moveTrack, projectDuration, uid, zoomToFit,
  type Asset, type Clip, type LibraryCategory, type ShapeStyle
} from '@core/index'
import { deleteSelected, duplicateSelected, splitSelected } from '../actions'
import { useStore } from '../store'
import { I } from './Icons'
import { useT, useTx } from './ui'

const TRACK_H = 54

export function Timeline() {
  const t = useT()
  const x = useTx()
  const {
    project, playhead, zoom, selectedClipId,
    setPlayhead, setPlaying, setZoom, select, mutate
  } = useStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const headsRef = useRef<HTMLDivElement>(null)
  const rulerRef = useRef<HTMLCanvasElement>(null)
  const [snapEnabled, setSnapEnabled] = useState(true)
  const [snapLine, setSnapLine] = useState<number | null>(null)
  const [dropTrackId, setDropTrackId] = useState<string | null>(null)
  const [peaksMap, setPeaksMap] = useState<Record<string, number[]>>({})
  const [editing, setEditing] = useState<{ kind: 'track' | 'marker'; id: string } | null>(null)
  const playing = useStore((s) => s.playing)

  // Keep the playhead in view while playing
  useEffect(() => {
    const sc = scrollRef.current
    if (!sc || !playing) return
    const x = playhead * zoom
    if (x > sc.scrollLeft + sc.clientWidth - 40 || x < sc.scrollLeft) sc.scrollLeft = Math.max(0, x - 80)
  }, [playhead, playing, zoom])

  const dur = Math.max(20, projectDuration(project) + 10)
  const totalWidth = Math.max(800, Math.ceil(dur * zoom))

  // Load audio peaks lazily for audio/video assets
  useEffect(() => {
    for (const a of project.assets) {
      if ((a.type === 'audio' || (a.type === 'video' && a.hasAudio)) && !peaksMap[a.id]) {
        setPeaksMap((m) => ({ ...m, [a.id]: [] }))
        window.chitro.media.peaks(a.path).then((p) => {
          setPeaksMap((m) => ({ ...m, [a.id]: p }))
        }).catch(() => undefined)
      }
    }
  }, [project.assets])

  // Draw ruler
  useEffect(() => {
    const c = rulerRef.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    c.width = totalWidth * dpr
    c.height = 26 * dpr
    c.style.width = `${totalWidth}px`
    c.style.height = '26px'
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, totalWidth, 26)
    const stepCandidates = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60]
    const major = stepCandidates.find((s) => s * zoom >= 70) ?? 60
    const minor = major / 5
    ctx.strokeStyle = 'rgba(150,150,150,0.35)'
    ctx.fillStyle = 'rgba(160,160,160,0.85)'
    ctx.font = '10px Inter, sans-serif'
    for (let sec = 0; sec <= dur; sec += minor) {
      const x = Math.round(sec * zoom) + 0.5
      const isMajor = Math.abs(sec / major - Math.round(sec / major)) < 1e-4
      ctx.beginPath()
      ctx.moveTo(x, isMajor ? 12 : 19)
      ctx.lineTo(x, 26)
      ctx.stroke()
      if (isMajor) {
        const m = Math.floor(sec / 60)
        const s = sec - m * 60
        const lbl = m > 0 ? `${m}:${s < 10 ? '0' : ''}${s.toFixed(major < 1 ? 1 : 0)}` : `${s.toFixed(major < 1 ? 1 : 0)}s`
        ctx.fillText(lbl, x + 4, 11)
      }
    }
  }, [totalWidth, zoom, dur, project.tracks.length])

  const clientXToTime = (clientX: number) => {
    const sc = scrollRef.current
    if (!sc) return 0
    const rect = sc.getBoundingClientRect()
    return Math.max(0, (clientX - rect.left + sc.scrollLeft) / zoom)
  }

  const snapTime = (raw: number, ignoreClipId?: string, disable?: boolean): { time: number; snapped: number | null } => {
    if (!snapEnabled || disable) return { time: Math.max(0, raw), snapped: null }
    const thresh = 8 / zoom
    const pts: number[] = [0, playhead, ...project.markers.map((m) => m.t)]
    for (const tr of project.tracks) {
      for (const c of tr.clips) {
        if (c.id === ignoreClipId) continue
        pts.push(c.start, c.start + c.duration)
      }
    }
    let best = raw
    let bestDist = thresh
    let hit: number | null = null
    for (const p of pts) {
      const d = Math.abs(p - raw)
      if (d < bestDist) {
        bestDist = d
        best = p
        hit = p
      }
    }
    return { time: Math.max(0, best), snapped: hit }
  }

  const onRulerPointerDown = (e: React.PointerEvent) => {
    setPlaying(false)
    setPlayhead(clientXToTime(e.clientX))
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => setPlayhead(clientXToTime(ev.clientX))
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
  }

  const startClipDrag = (e: React.PointerEvent, clip: Clip, trackIdx: number, mode: 'move' | 'trim-l' | 'trim-r') => {
    e.stopPropagation()
    select(clip.id)
    const tr = project.tracks[trackIdx]
    if (tr.locked) return
    const startX = e.clientX
    const startY = e.clientY
    const origStart = clip.start
    const origDur = clip.duration
    const origIn = clip.inPoint
    const asset = getAsset(project, clip.assetId)
    const maxSourceDur = asset?.duration ? asset.duration / clip.speed : Infinity
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)

    const move = (ev: PointerEvent) => {
      const dt = (ev.clientX - startX) / zoom
      if (mode === 'move') {
        const s1 = snapTime(origStart + dt, clip.id, ev.altKey)
        const s2 = snapTime(origStart + dt + origDur, clip.id, ev.altKey)
        let nextStart = Math.max(0, origStart + dt)
        let snapped: number | null = null
        if (s1.snapped !== null) { nextStart = s1.time; snapped = s1.snapped }
        else if (s2.snapped !== null) { nextStart = Math.max(0, s2.time - origDur); snapped = s2.snapped }
        setSnapLine(snapped)

        const rowDelta = Math.round((ev.clientY - startY) / TRACK_H)
        const targetIdx = Math.max(0, Math.min(project.tracks.length - 1, trackIdx + rowDelta))
        mutate((p) => {
          const found = findClip(p, clip.id)
          if (!found) return
          found.clip.start = +nextStart.toFixed(4)
          const dest = p.tracks[targetIdx]
          if (dest && !dest.locked && dest.id !== found.track.id) {
            const isAudioClip = found.clip.type === 'media' && getAsset(p, found.clip.assetId)?.type === 'audio'
            if ((isAudioClip && dest.kind === 'audio') || (!isAudioClip && dest.kind === 'video')) {
              found.track.clips.splice(found.index, 1)
              dest.clips.push(found.clip)
            }
          }
        }, `tl_move_${clip.id}`)
      } else if (mode === 'trim-l') {
        const s = snapTime(origStart + dt, clip.id, ev.altKey)
        setSnapLine(s.snapped)
        const maxTrimRight = origStart + origDur - 0.08
        const minStart = asset?.duration ? origStart - origIn / clip.speed : 0
        const nextStart = Math.max(0, minStart, Math.min(maxTrimRight, s.time))
        const delta = nextStart - origStart
        mutate((p) => {
          const found = findClip(p, clip.id)
          if (!found) return
          found.clip.start = +nextStart.toFixed(4)
          found.clip.duration = +(origDur - delta).toFixed(4)
          found.clip.inPoint = Math.max(0, +(origIn + delta * found.clip.speed).toFixed(4))
        }, `tl_triml_${clip.id}`)
      } else {
        const s = snapTime(origStart + origDur + dt, clip.id, ev.altKey)
        setSnapLine(s.snapped)
        const maxDur = Number.isFinite(maxSourceDur) ? maxSourceDur - origIn / clip.speed : 3600
        const nextDur = Math.max(0.08, Math.min(maxDur, s.time - origStart))
        mutate((p) => {
          const found = findClip(p, clip.id)
          if (!found) return
          found.clip.duration = +nextDur.toFixed(4)
        }, `tl_trimr_${clip.id}`)
      }
    }

    const up = () => {
      setSnapLine(null)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
  }

  const handleTrackDrop = async (e: React.DragEvent, trackId: string) => {
    e.preventDefault()
    setDropTrackId(null)
    const atTime = Math.max(0, +clientXToTime(e.clientX).toFixed(3))

    // OS file drop
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      for (const file of Array.from(e.dataTransfer.files)) {
        const filePath = (file as File & { path?: string }).path
        if (!filePath) continue
        const asset = await window.chitro.media.asset(filePath, 'imported')
        if (asset) placeAssetOnTrack(asset, trackId, atTime)
      }
      return
    }

    const raw = e.dataTransfer.getData('application/x-chitro-item')
    if (!raw) return
    const item = JSON.parse(raw)
    if (item.kind === 'rig-character') {
      let id = ''
      mutate((p) => {
        const tr = p.tracks.find((x) => x.id === trackId && x.kind === 'video' && !x.locked) ?? p.tracks.find((x) => x.kind === 'video' && !x.locked)
        if (!tr) return
        const c = createCharacterClip(p, item.characterId, atTime)
        id = c.id
        tr.clips.push(c)
      })
      if (id) select(id)
    } else if (item.kind === 'rig-environment') {
      let id = ''
      mutate((p) => {
        const tr = p.tracks.find((x) => x.id === trackId && x.kind === 'video' && !x.locked) ?? p.tracks.find((x) => x.kind === 'video' && !x.locked)
        if (!tr) return
        const c = createEnvironmentClip(p, item.envId, atTime)
        id = c.id
        tr.clips.push(c)
      })
      if (id) select(id)
    } else if (item.kind === 'story-prop') {
      let id = ''
      mutate((p) => {
        const tr = p.tracks.find((x) => x.id === trackId && x.kind === 'video' && !x.locked) ?? p.tracks.find((x) => x.kind === 'video' && !x.locked)
        if (!tr) return
        const c = createPropClip(p, item.propId, atTime, { animIn: { presetId: 'pop', duration: 0.3 } })
        id = c.id
        tr.clips.push(c)
      })
      if (id) select(id)
    } else if (item.kind === 'library') {
      const asset = await window.chitro.media.asset(item.path, item.category as LibraryCategory)
      if (asset) placeAssetOnTrack(asset, trackId, atTime)
    } else if (item.kind === 'asset') {
      const asset = project.assets.find((a) => a.id === item.assetId)
      if (asset) placeAssetOnTrack(asset, trackId, atTime)
    } else if (item.kind === 'text') {
      let id = ''
      mutate((p) => {
        const tr = p.tracks.find((x) => x.id === trackId && x.kind === 'video' && !x.locked) ?? p.tracks.find((x) => x.kind === 'video' && !x.locked)
        if (!tr) return
        const c = createTextClip(p, item.sample ?? 'Text', atTime, item.presetId)
        id = c.id
        tr.clips.push(c)
      })
      if (id) select(id)
    } else if (item.kind === 'shape') {
      let id = ''
      mutate((p) => {
        const tr = p.tracks.find((x) => x.id === trackId && x.kind === 'video' && !x.locked) ?? p.tracks.find((x) => x.kind === 'video' && !x.locked)
        if (!tr) return
        const c = createShapeClip(p, item.shape as Partial<ShapeStyle>, atTime, { name: item.name })
        id = c.id
        tr.clips.push(c)
      })
      if (id) select(id)
    }
  }

  const placeAssetOnTrack = (asset: Asset, trackId: string, atTime: number) => {
    let id = ''
    mutate((p) => {
      let ex = p.assets.find((a) => a.path === asset.path)
      if (!ex) { p.assets.push(asset); ex = asset }
      const want = ex.type === 'audio' ? 'audio' : 'video'
      let tr = p.tracks.find((x) => x.id === trackId && x.kind === want && !x.locked)
      if (!tr) tr = p.tracks.find((x) => x.kind === want && !x.locked)
      if (!tr) {
        tr = createTrack(want)
        if (want === 'video') p.tracks.unshift(tr)
        else p.tracks.push(tr)
      }
      const c = createMediaClip(p, ex, atTime)
      id = c.id
      tr.clips.push(c)
    })
    if (id) select(id)
  }

  const doSplit = splitSelected
  const doDuplicate = duplicateSelected
  const doDelete = () => deleteSelected(false)

  const fitZoom = () => {
    const w = scrollRef.current?.clientWidth ?? 0
    setZoom(zoomToFit(projectDuration(project), w))
    if (scrollRef.current) scrollRef.current.scrollLeft = 0
  }

  const commitRename = (value: string) => {
    const ed = editing
    setEditing(null)
    const name = value.trim()
    if (!ed || !name) return
    mutate((p) => {
      if (ed.kind === 'track') { const x = p.tracks.find((k) => k.id === ed.id); if (x) x.name = name }
      else { const m = p.markers.find((k) => k.id === ed.id); if (m) m.label = name }
    })
  }

  const tIdxOf = (id: string) => project.tracks.findIndex((k) => k.id === id)

  const removeTrack = (id: string, clipCount: number) => {
    if (clipCount > 0 && !window.confirm(`This track has ${clipCount} clip(s). Remove it and its clips?`)) return
    mutate((p) => { p.tracks = p.tracks.filter((k) => k.id !== id) })
  }

  const clipBg = (clip: Clip) => {
    if (clip.type === 'character') return 'var(--clip-char)'
    if (clip.type === 'environment') return 'var(--clip-env)'
    if (clip.type === 'prop') return 'var(--clip-prop)'
    if (clip.type === 'text') return 'var(--clip-text)'
    if (clip.type === 'shape') return 'var(--clip-shape)'
    const a = getAsset(project, clip.assetId)
    if (a?.type === 'audio') return 'var(--clip-audio)'
    if (a?.type === 'image') return 'var(--clip-image)'
    return 'var(--clip-video)'
  }

  return (
    <section className="timeline" style={{ ['--track-h' as string]: `${TRACK_H}px` }}>
      <div className="tl-toolbar">
        <button className="btn ghost" disabled={!selectedClipId} onClick={doSplit} title={x('Split (S)')}>
          <I.scissors /> {t('split')}
        </button>
        <button className="btn ghost" disabled={!selectedClipId} onClick={doDuplicate} title={x('Duplicate (Ctrl+D)')}>
          <I.copy /> {t('duplicate')}
        </button>
        <button className="btn ghost" disabled={!selectedClipId} onClick={doDelete} title={x('Delete (Del)')}>
          <I.trash /> {t('delete')}
        </button>

        <div style={{ width: 1, height: 18, background: 'var(--border)', margin: '0 4px' }} />

        <button className="btn ghost" onClick={() => mutate((p) => { p.tracks.unshift(createTrack('video', `Video ${p.tracks.filter((x) => x.kind === 'video').length + 1}`)) })}>
          <I.plus /> {t('addTrackVideo')}
        </button>
        <button className="btn ghost" onClick={() => mutate((p) => { p.tracks.push(createTrack('audio', `Audio ${p.tracks.filter((x) => x.kind === 'audio').length + 1}`)) })}>
          <I.plus /> {t('addTrackAudio')}
        </button>
        <button className="btn ghost" onClick={() => mutate((p) => { p.markers.push({ id: uid('mk'), t: +playhead.toFixed(3), label: 'M', color: '#f5b740' }) })}>
          <I.marker /> {t('addMarker')}
        </button>

        <div className="spacer" />

        <button className={`btn icon ${snapEnabled ? 'active' : 'ghost'}`} onClick={() => setSnapEnabled(!snapEnabled)} title={x('Snapping')}>
          <I.magnet />
        </button>
        <button className="btn ghost" onClick={fitZoom} title={x('Zoom to fit')}>{t('fit')}</button>
        <button className="btn icon ghost" onClick={() => setZoom(zoom / 1.25)} title={x('Zoom Out')}><I.zoomOut /></button>
        <input
          type="range"
          style={{ width: 100 }}
          min={12}
          max={400}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        />
        <button className="btn icon ghost" onClick={() => setZoom(zoom * 1.25)} title={x('Zoom In')}><I.zoomIn /></button>
      </div>

      <div className="tl-main">
        {/* Track Headers */}
        <div className="tl-heads" ref={headsRef}>
          <div className="tl-ruler-spacer" />
          {project.tracks.map((tr) => (
            <div key={tr.id} className="tl-head">
              {editing?.kind === 'track' && editing.id === tr.id ? (
                <input
                  className="input tname-edit"
                  autoFocus
                  defaultValue={tr.name}
                  onFocus={(e) => e.target.select()}
                  onBlur={(e) => commitRename(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setEditing(null) }}
                />
              ) : (
                <span className="tname" title={`${tr.name} (double-click to rename)`} onDoubleClick={() => setEditing({ kind: 'track', id: tr.id })}>{tr.name}</span>
              )}
              {tr.kind === 'video' && (
                <button
                  className={`btn icon ghost ${tr.hidden ? 'active' : ''}`}
                  onClick={() => mutate((p) => { const x = p.tracks.find((k) => k.id === tr.id); if (x) x.hidden = !x.hidden })}
                  title={x('Show / Hide')}
                >
                  {tr.hidden ? <I.eyeOff /> : <I.eye />}
                </button>
              )}
              <button
                className={`btn icon ghost ${tr.muted ? 'active' : ''}`}
                onClick={() => mutate((p) => { const x = p.tracks.find((k) => k.id === tr.id); if (x) x.muted = !x.muted })}
                title={x('Mute')}
              >
                {tr.muted ? <I.mute /> : <I.volume />}
              </button>
              <button
                className={`btn icon ghost ${tr.locked ? 'active' : ''}`}
                onClick={() => mutate((p) => { const x = p.tracks.find((k) => k.id === tr.id); if (x) x.locked = !x.locked })}
                title={x('Lock')}
              >
                {tr.locked ? <I.lock /> : <I.unlock />}
              </button>
              <button className="btn icon ghost" title={x('Close all gaps on this track')} onClick={() => mutate((p) => { closeGaps(p, tr.id) })}>⇤</button>
              <button className="btn icon ghost" title={x('Move track up')} disabled={tIdxOf(tr.id) === 0} onClick={() => mutate((p) => { moveTrack(p, tr.id, -1) })}>▲</button>
              <button className="btn icon ghost" title={x('Move track down')} disabled={tIdxOf(tr.id) === project.tracks.length - 1} onClick={() => mutate((p) => { moveTrack(p, tr.id, 1) })}>▼</button>
              {project.tracks.length > 1 && (
                <button
                  className="btn icon ghost"
                  onClick={() => removeTrack(tr.id, tr.clips.length)}
                  title={x('Remove Track')}
                >
                  <I.close />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Scrollable Tracks Canvas */}
        <div
          className="tl-scroll"
          ref={scrollRef}
          onScroll={(e) => { if (headsRef.current) headsRef.current.scrollTop = e.currentTarget.scrollTop }}
          onWheel={(e) => {
            if (e.ctrlKey) {
              e.preventDefault()
              setZoom(zoom * (e.deltaY < 0 ? 1.15 : 0.87))
            }
          }}
        >
          <div className="tl-content" style={{ width: totalWidth }}>
            <div className="ruler" onPointerDown={onRulerPointerDown}>
              <canvas ref={rulerRef} />
              {project.markers.map((mk) => (
                <div
                  key={mk.id}
                  className="marker"
                  style={{ left: mk.t * zoom, background: mk.color }}
                  title={`${mk.label} (${mk.t.toFixed(2)}s) — double-click to rename, right-click to remove`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => { setPlaying(false); setPlayhead(mk.t) }}
                  onDoubleClick={() => setEditing({ kind: 'marker', id: mk.id })}
                  onContextMenu={(e) => { e.preventDefault(); mutate((p) => { p.markers = p.markers.filter((x) => x.id !== mk.id) }) }}
                >
                  {editing?.kind === 'marker' && editing.id === mk.id ? (
                    <input
                      className="input marker-edit"
                      autoFocus
                      defaultValue={mk.label}
                      onFocus={(e) => e.target.select()}
                      onBlur={(e) => commitRename(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onDoubleClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setEditing(null) }}
                    />
                  ) : (
                    mk.label !== 'M' && <span className="marker-label">{mk.label}</span>
                  )}
                </div>
              ))}
            </div>

            {project.tracks.map((tr, tIdx) => (
              <div
                key={tr.id}
                className={`track-row ${tr.kind === 'audio' ? 'audio' : ''}`}
                onPointerDown={(e) => { if (e.target === e.currentTarget) select(null) }}
                onDragOver={(e) => { e.preventDefault(); setDropTrackId(tr.id) }}
                onDragLeave={() => { if (dropTrackId === tr.id) setDropTrackId(null) }}
                onDrop={(e) => handleTrackDrop(e, tr.id)}
              >
                {dropTrackId === tr.id && <div className="drop-hint" />}
                {tr.clips.map((clip) => {
                  const left = clip.start * zoom
                  const width = Math.max(6, clip.duration * zoom)
                  const kfs = allKeyframeTimes(clip)
                  const asset = getAsset(project, clip.assetId)
                  const peaks = asset ? peaksMap[asset.id] : undefined
                  return (
                    <div
                      key={clip.id}
                      className={`clip ${selectedClipId === clip.id ? 'sel' : ''}`}
                      style={{ left, width, background: clipBg(clip), opacity: tr.hidden || tr.muted ? 0.45 : 1 }}
                      onPointerDown={(e) => startClipDrag(e, clip, tIdx, 'move')}
                    >
                      <div className="handle l" onPointerDown={(e) => startClipDrag(e, clip, tIdx, 'trim-l')} />
                      <div className="handle r" onPointerDown={(e) => startClipDrag(e, clip, tIdx, 'trim-r')} />

                      {clip.animIn && <div className="anim-badge" style={{ left: 0, width: Math.min(width, clip.animIn.duration * zoom) }} />}
                      {clip.animOut && <div className="anim-badge" style={{ right: 0, width: Math.min(width, clip.animOut.duration * zoom) }} />}

                      <span className="cname">{clip.name}</span>

                      {peaks && peaks.length > 0 && (
                        <WaveformMini peaks={peaks} inPoint={clip.inPoint} duration={clip.duration * clip.speed} width={width} />
                      )}

                      {kfs.map((kt) => (
                        <div
                          key={kt}
                          className="kf"
                          style={{ left: kt * zoom }}
                          title={`Keyframe @ ${kt.toFixed(2)}s`}
                          onPointerDown={(e) => {
                            e.stopPropagation()
                            select(clip.id)
                            setPlayhead(clip.start + kt)
                          }}
                        />
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}

            {snapLine !== null && <div className="snapline" style={{ left: snapLine * zoom }} />}
            <div className="playhead" style={{ left: playhead * zoom }} />
          </div>
        </div>
      </div>
    </section>
  )
}

function WaveformMini(props: { peaks: number[]; inPoint: number; duration: number; width: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const w = Math.min(4000, Math.max(10, Math.round(props.width)))
    const h = 30
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    const startIdx = Math.floor(props.inPoint * 50)
    const count = Math.max(1, Math.floor(props.duration * 50))
    const barW = Math.max(1, w / Math.min(w, 180))
    for (let x = 0; x < w; x += barW + 1) {
      const pIdx = startIdx + Math.floor((x / w) * count)
      const val = props.peaks[pIdx] ?? 0
      const bh = Math.max(1, val * h)
      ctx.fillRect(x, h - bh, barW, bh)
    }
  }, [props.peaks, props.inPoint, props.duration, props.width])
  return <canvas ref={ref} className="wave" style={{ width: props.width }} />
}
