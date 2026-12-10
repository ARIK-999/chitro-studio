import { useState } from 'react'
import {
  ANIMATION_PRESETS, ASPECT_PRESETS, CHARACTER_RIGS, EASE_NAMES, ENVIRONMENT_DEFS, FONT_FAMILIES, STORY_PROPS, STORY_PROP_MAP,
  allKeyframeTimes, centerClip, defaultChrome, defaultFilters, defaultTransform, findClip, getPropValue,
  removeKeyframe, setKeyframe, writeProp,
  type AnimProp, type BlendMode, type CharacterClipData, type CharacterExpression, type CharacterGesture, type Clip, type EaseName, type EnvironmentClipData, type StoryChrome
} from '@core/index'
import { useSelectedClip, useStore } from '../store'
import { I } from './Icons'
import { ColorField, NumberField, Row, Seg, useT, useTx } from './ui'

type PropTab = 'transform' | 'animation' | 'effects' | 'style'

export function PropertiesPanel() {
  const t = useT()
  const x = useTx()
  const { project, playhead, mutate, setPlayhead, lang } = useStore()
  const clip = useSelectedClip()
  const [tab, setTab] = useState<PropTab>('style')
  const [defaultEase, setDefaultEase] = useState<EaseName>('easeInOut')

  if (!clip) {
    return (
      <aside className="panel right">
        <div className="props-tabs">
          <button className="on">{t('project')}</button>
        </div>
        <div className="props-body">
          <div className="group">
            <h4>{t('canvas')}</h4>
            <Row label={t('name')}>
              <input
                className="input"
                value={project.name}
                onChange={(e) => mutate((p) => { p.name = e.target.value }, 'proj_name')}
              />
            </Row>
            <Row label={t('aspect')}>
              <select
                className="input"
                value={ASPECT_PRESETS.find((a) => a.width === project.width && a.height === project.height)?.id ?? 'custom'}
                onChange={(e) => {
                  const pr = ASPECT_PRESETS.find((a) => a.id === e.target.value)
                  if (pr) mutate((p) => { p.width = pr.width; p.height = pr.height })
                }}
              >
                {ASPECT_PRESETS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                <option value="custom">{x('Custom')}</option>
              </select>
            </Row>
            <Row label={t('resolution')}>
              <div className="pair">
                <NumberField label="W" value={project.width} min={120} max={7680} step={2} precision={0} onChange={(v) => mutate((p) => { p.width = Math.round(v) & ~1 }, 'proj_w')} />
                <NumberField label="H" value={project.height} min={120} max={7680} step={2} precision={0} onChange={(v) => mutate((p) => { p.height = Math.round(v) & ~1 }, 'proj_h')} />
              </div>
            </Row>
            <Row label={t('fps')}>
              <NumberField value={project.fps} min={12} max={120} step={1} precision={0} onChange={(v) => mutate((p) => { p.fps = Math.round(v) }, 'proj_fps')} />
            </Row>
            <Row label={t('background')}>
              <ColorField value={project.background} onChange={(v) => mutate((p) => { p.background = v }, 'proj_bg')} />
            </Row>
          </div>
          <div className="group">
            <h4>Story Chrome (সিঁড়ি / নানু লুক)</h4>
            <Row label="Badge">
              <input
                type="checkbox"
                checked={!!project.chrome?.badgeEnabled}
                onChange={(e) => mutate((p) => { p.chrome = { ...(p.chrome ?? defaultChrome()), badgeEnabled: e.target.checked } })}
              />
            </Row>
            {project.chrome?.badgeEnabled && (
              <>
                <Row label="Title">
                  <input className="input" value={project.chrome.storyTitle} onChange={(e) => mutate((p) => { if (p.chrome) p.chrome.storyTitle = e.target.value }, 'ch_t')} />
                </Row>
                <Row label="Author">
                  <input className="input" value={project.chrome.authorName} onChange={(e) => mutate((p) => { if (p.chrome) p.chrome.authorName = e.target.value }, 'ch_a')} />
                </Row>
                <Row label="Icon">
                  <select className="input" value={project.chrome.badgeIcon} onChange={(e) => mutate((p) => { if (p.chrome) p.chrome.badgeIcon = e.target.value as StoryChrome['badgeIcon'] })}>
                    <option value="stairs">Stairs (সিঁড়ি)</option>
                    <option value="letter">Letter (চিঠি)</option>
                    <option value="paw">Paw (মুনি)</option>
                    <option value="moon">Moon (চাঁদ)</option>
                    <option value="book">Book (বই)</option>
                  </select>
                </Row>
              </>
            )}
            <Row label="Film Grain">
              <input
                type="checkbox"
                checked={project.chrome?.cinematicOverlay ?? true}
                onChange={(e) => mutate((p) => { p.chrome = { ...(p.chrome ?? defaultChrome()), cinematicOverlay: e.target.checked } })}
              />
            </Row>
            <Row label={lang === 'bn' ? 'আবহাওয়া (FX)' : 'Weather FX'}>
              <select
                className="input"
                value={project.chrome?.atmosphere ?? 'none'}
                onChange={(e) => mutate((p) => { p.chrome = { ...(p.chrome ?? defaultChrome()), atmosphere: e.target.value as StoryChrome['atmosphere'] } })}
              >
                <option value="none">None</option>
                <option value="fog">Night Fog (কুয়াশা)</option>
                <option value="rain">Rain (বৃষ্টি)</option>
                <option value="fireflies">Fireflies (জোনাকি)</option>
                <option value="dust">Dust Motes (ধূলিকণা)</option>
                <option value="embers">Embers (ফুলকি)</option>
              </select>
            </Row>
            <Row label={lang === 'bn' ? 'কালার গ্রেড' : 'Color Grade'}>
              <select
                className="input"
                value={project.chrome?.colorGrade ?? 'none'}
                onChange={(e) => mutate((p) => { p.chrome = { ...(p.chrome ?? defaultChrome()), colorGrade: e.target.value as StoryChrome['colorGrade'] } })}
              >
                <option value="none">{x('Natural')}</option>
                <option value="moody-night">Moody Night (রাত)</option>
                <option value="warm-memory">Warm Memory (স্মৃতি)</option>
                <option value="horror-noir">Horror Noir (ভয়)</option>
                <option value="dhaka-monsoon">Dhaka Monsoon (বর্ষা)</option>
              </select>
            </Row>
            <Row label="Letterbox">
              <input
                type="checkbox"
                checked={!!project.chrome?.letterbox}
                onChange={(e) => mutate((p) => { p.chrome = { ...(p.chrome ?? defaultChrome()), letterbox: e.target.checked } })}
              />
            </Row>
            <Row label="Outro Black">
              <NumberField value={project.chrome?.fadeOutBlack ?? 1.5} min={0} max={8} step={0.1} precision={1} suffix="s" onChange={(v) => mutate((p) => { p.chrome = { ...(p.chrome ?? defaultChrome()), fadeOutBlack: v } }, 'ch_fo')} />
            </Row>
          </div>
          <div className="hint">{t('selectClip')}</div>
        </div>
      </aside>
    )
  }

  const lt = Math.max(0, Math.min(clip.duration, playhead - clip.start))

  const updateClip = (fn: (c: Clip) => void, key?: string) => {
    mutate((p) => {
      const f = findClip(p, clip.id)
      if (f) fn(f.clip)
    }, key ? `${key}_${clip.id}` : undefined)
  }

  const kfButton = (prop: AnimProp) => {
    const list = clip.keyframes[prop] ?? []
    const atNow = list.find((k) => Math.abs(k.t - lt) < 0.02)
    const hasAny = list.length > 0
    return (
      <button
        className={`kf-btn ${atNow || hasAny ? 'has' : ''}`}
        title={atNow ? t('removeKeyframe') : t('addKeyframe')}
        onClick={() => {
          const curVal = getPropValue(clip, prop, lt)
          updateClip((c) => {
            if (atNow) removeKeyframe(c, prop, atNow.t)
            else setKeyframe(c, prop, lt, curVal, defaultEase)
          })
        }}
      >
        {atNow ? <I.diamondFill /> : <I.diamond />}
      </button>
    )
  }

  const allTimes = allKeyframeTimes(clip)
  const jumpKeyframe = (dir: -1 | 1) => {
    if (!allTimes.length) return
    if (dir < 0) {
      const prev = [...allTimes].reverse().find((kt) => kt < lt - 0.02)
      if (prev !== undefined) setPlayhead(clip.start + prev)
    } else {
      const next = allTimes.find((kt) => kt > lt + 0.02)
      if (next !== undefined) setPlayhead(clip.start + next)
    }
  }

  const transitions = ANIMATION_PRESETS.filter((p) => p.category === 'transition')
  const loops = ANIMATION_PRESETS.filter((p) => p.category === 'loop')
  const hasStyle = clip.type === 'text' || clip.type === 'shape' || clip.type === 'character' || clip.type === 'environment' || clip.type === 'prop'
  const activeTab: PropTab = tab === 'style' && !hasStyle ? 'transform' : tab

  return (
    <aside className="panel right">
      <div className="props-tabs">
        {hasStyle && (
          <button type="button" className={activeTab === 'style' ? 'on' : ''} onClick={() => setTab('style')}>
            {clip.type === 'character' ? (lang === 'bn' ? 'ক্যারেক্টার' : 'Character')
              : clip.type === 'environment' ? (lang === 'bn' ? 'দৃশ্যপট' : 'Scene')
                : clip.type === 'prop' ? (lang === 'bn' ? 'এলিমেন্ট' : 'Prop')
                  : t('style')}
          </button>
        )}
        <button type="button" className={activeTab === 'transform' ? 'on' : ''} onClick={() => setTab('transform')}>{t('transform')}</button>
        <button type="button" className={activeTab === 'animation' ? 'on' : ''} onClick={() => setTab('animation')}>{t('animation')}</button>
        <button type="button" className={activeTab === 'effects' ? 'on' : ''} onClick={() => setTab('effects')}>{t('effects')}</button>
      </div>

      <div className="props-body">
        {/* TRANSFORM & TIMING & KEYFRAME CONTROLS */}
        {activeTab === 'transform' && (
          <>
            <div className="group">
              <h4>
                <span>{t('clip')}</span>
                <span className="tag">{clip.type}</span>
              </h4>
              <Row label={t('name')}>
                <input className="input" value={clip.name} onChange={(e) => updateClip((c) => { c.name = e.target.value }, 'cname')} />
              </Row>
              <Row label={t('duration')}>
                <NumberField value={clip.duration} min={0.1} max={3600} step={0.1} precision={2} suffix="s" onChange={(v) => updateClip((c) => { c.duration = v }, 'cdur')} />
              </Row>
              {clip.type === 'media' && (
                <>
                  <Row label={t('speed')}>
                    <NumberField value={clip.speed} min={0.1} max={16} step={0.05} precision={2} suffix="×" onChange={(v) => updateClip((c) => { c.speed = v }, 'cspd')} />
                  </Row>
                  <Row label={t('volume')} extra={kfButton('volume')}>
                    <NumberField value={getPropValue(clip, 'volume', lt)} display={100} min={0} max={2} step={0.02} precision={0} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'volume', lt, v), 'cvol')} />
                  </Row>
                </>
              )}
              <Row label={t('fadeIn')}>
                <NumberField value={clip.fadeIn} min={0} max={clip.duration} step={0.05} precision={2} suffix="s" onChange={(v) => updateClip((c) => { c.fadeIn = v }, 'cfadein')} />
              </Row>
              <Row label={t('fadeOut')}>
                <NumberField value={clip.fadeOut} min={0} max={clip.duration} step={0.05} precision={2} suffix="s" onChange={(v) => updateClip((c) => { c.fadeOut = v }, 'cfadeout')} />
              </Row>
            </div>

            <div className="group">
              <h4>
                <span>{t('transform')}</span>
                <button className="btn ghost" style={{ height: 20, fontSize: 11 }} onClick={() => updateClip((c) => { c.transform = defaultTransform(project) })}>{t('reset')}</button>
              </h4>
              <Row label={t('position')} extra={<>{kfButton('x')}</>}>
                <div className="pair">
                  <NumberField label="X" value={getPropValue(clip, 'x', lt)} step={1} precision={0} onChange={(v) => updateClip((c) => writeProp(c, 'x', lt, v), 'tx')} />
                  <NumberField label="Y" value={getPropValue(clip, 'y', lt)} step={1} precision={0} onChange={(v) => updateClip((c) => writeProp(c, 'y', lt, v), 'ty')} />
                </div>
              </Row>
              <Row label="Y Key" extra={kfButton('y')}>
                <span style={{ color: 'var(--muted)', fontSize: 11 }}>t = {lt.toFixed(2)}s</span>
              </Row>
              <Row label="Center">
                <div className="pair">
                  <button className="btn" onClick={() => mutate((p) => { const f = findClip(p, clip.id); if (f) centerClip(p, f.clip, 'x') })}>{x('Center X')}</button>
                  <button className="btn" onClick={() => mutate((p) => { const f = findClip(p, clip.id); if (f) centerClip(p, f.clip, 'y') })}>{x('Center Y')}</button>
                </div>
              </Row>
              <Row label={t('scale')} extra={kfButton('scale')}>
                <NumberField value={getPropValue(clip, 'scale', lt)} display={100} min={0.01} max={20} step={0.01} precision={1} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'scale', lt, v), 'tsc')} />
              </Row>
              <Row label="Scale X/Y" extra={kfButton('scaleX')}>
                <div className="pair">
                  <NumberField label="X" value={getPropValue(clip, 'scaleX', lt)} display={100} min={-10} max={10} step={0.02} precision={0} onChange={(v) => updateClip((c) => writeProp(c, 'scaleX', lt, v), 'tscx')} />
                  <NumberField label="Y" value={getPropValue(clip, 'scaleY', lt)} display={100} min={-10} max={10} step={0.02} precision={0} onChange={(v) => updateClip((c) => writeProp(c, 'scaleY', lt, v), 'tscy')} />
                </div>
              </Row>
              <Row label={t('rotation')} extra={kfButton('rotation')}>
                <NumberField value={getPropValue(clip, 'rotation', lt)} step={1} precision={1} suffix="°" onChange={(v) => updateClip((c) => writeProp(c, 'rotation', lt, v), 'trot')} />
              </Row>
              <Row label={t('opacity')} extra={kfButton('opacity')}>
                <NumberField value={getPropValue(clip, 'opacity', lt)} display={100} min={0} max={1} step={0.01} precision={0} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'opacity', lt, v), 'topa')} />
              </Row>
              <Row label={t('blend')}>
                <select className="input" value={clip.blend} onChange={(e) => updateClip((c) => { c.blend = e.target.value as BlendMode })}>
                  {(['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'add'] as BlendMode[]).map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </Row>
            </div>

            <div className="group">
              <h4>
                <span>{t('keyframe')} ({allTimes.length})</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn icon ghost" disabled={!allTimes.length} onClick={() => jumpKeyframe(-1)} title={t('prevKey')}><I.stepBack /></button>
                  <button className="btn icon ghost" disabled={!allTimes.length} onClick={() => jumpKeyframe(1)} title={t('nextKey')}><I.stepFwd /></button>
                </div>
              </h4>
              <Row label={t('ease')}>
                <select
                  className="input"
                  value={defaultEase}
                  onChange={(e) => {
                    const nextEase = e.target.value as EaseName
                    setDefaultEase(nextEase)
                    updateClip((c) => {
                      for (const list of Object.values(c.keyframes)) {
                        for (const k of list ?? []) {
                          if (Math.abs(k.t - lt) < 0.03) k.ease = nextEase
                        }
                      }
                    })
                  }}
                >
                  {EASE_NAMES.map((en) => <option key={en} value={en}>{en}</option>)}
                </select>
              </Row>
            </div>
          </>
        )}

        {/* ANIMATION PRESETS (48 built-in) */}
        {activeTab === 'animation' && (
          <>
            <div className="group">
              <h4><span>{t('in')} ({transitions.length})</span></h4>
              {clip.animIn && (
                <Row label={t('duration')}>
                  <NumberField value={clip.animIn.duration} min={0.05} max={clip.duration} step={0.05} precision={2} suffix="s" onChange={(v) => updateClip((c) => { if (c.animIn) c.animIn.duration = v }, 'anin_d')} />
                </Row>
              )}
              <div className="preset-grid">
                <button className={`preset ${!clip.animIn ? 'on' : ''}`} onClick={() => updateClip((c) => { c.animIn = undefined })}>{t('none')}</button>
                {transitions.map((p) => (
                  <button
                    key={p.id}
                    className={`preset ${clip.animIn?.presetId === p.id ? 'on' : ''}`}
                    title={lang === 'bn' ? p.nameBn : p.name}
                    onClick={() => updateClip((c) => { c.animIn = { presetId: p.id, duration: Math.min(p.duration, c.duration * 0.5) } })}
                  >
                    {lang === 'bn' ? p.nameBn : p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="group">
              <h4><span>{t('out')} ({transitions.length})</span></h4>
              {clip.animOut && (
                <Row label={t('duration')}>
                  <NumberField value={clip.animOut.duration} min={0.05} max={clip.duration} step={0.05} precision={2} suffix="s" onChange={(v) => updateClip((c) => { if (c.animOut) c.animOut.duration = v }, 'anout_d')} />
                </Row>
              )}
              <div className="preset-grid">
                <button className={`preset ${!clip.animOut ? 'on' : ''}`} onClick={() => updateClip((c) => { c.animOut = undefined })}>{t('none')}</button>
                {transitions.map((p) => (
                  <button
                    key={p.id}
                    className={`preset ${clip.animOut?.presetId === p.id ? 'on' : ''}`}
                    title={lang === 'bn' ? p.nameBn : p.name}
                    onClick={() => updateClip((c) => { c.animOut = { presetId: p.id, duration: Math.min(p.duration, c.duration * 0.5) } })}
                  >
                    {lang === 'bn' ? p.nameBn : p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="group">
              <h4><span>{t('loop')} ({loops.length})</span></h4>
              {clip.animLoop && (
                <Row label={t('duration')}>
                  <NumberField value={clip.animLoop.duration} min={0.1} max={30} step={0.1} precision={2} suffix="s" onChange={(v) => updateClip((c) => { if (c.animLoop) c.animLoop.duration = v }, 'anloop_d')} />
                </Row>
              )}
              <div className="preset-grid">
                <button className={`preset ${!clip.animLoop ? 'on' : ''}`} onClick={() => updateClip((c) => { c.animLoop = undefined })}>{t('none')}</button>
                {loops.map((p) => (
                  <button
                    key={p.id}
                    className={`preset ${clip.animLoop?.presetId === p.id ? 'on' : ''}`}
                    title={lang === 'bn' ? p.nameBn : p.name}
                    onClick={() => updateClip((c) => { c.animLoop = { presetId: p.id, duration: p.duration } })}
                  >
                    {lang === 'bn' ? p.nameBn : p.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* VIDEO FILTERS & EFFECTS */}
        {activeTab === 'effects' && (
          <div className="group">
            <h4>
              <span>{t('effects')}</span>
              <button className="btn ghost" style={{ height: 20, fontSize: 11 }} onClick={() => updateClip((c) => { c.filters = defaultFilters() })}>{t('reset')}</button>
            </h4>
            <Row label={t('blur')} extra={kfButton('blur')}>
              <NumberField value={getPropValue(clip, 'blur', lt)} min={0} max={100} step={0.5} precision={1} suffix="px" onChange={(v) => updateClip((c) => writeProp(c, 'blur', lt, v), 'fblur')} />
            </Row>
            <Row label={t('brightness')} extra={kfButton('brightness')}>
              <NumberField value={getPropValue(clip, 'brightness', lt)} display={100} min={0} max={4} step={0.02} precision={0} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'brightness', lt, v), 'fbri')} />
            </Row>
            <Row label={t('contrast')} extra={kfButton('contrast')}>
              <NumberField value={getPropValue(clip, 'contrast', lt)} display={100} min={0} max={4} step={0.02} precision={0} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'contrast', lt, v), 'fcon')} />
            </Row>
            <Row label={t('saturation')} extra={kfButton('saturation')}>
              <NumberField value={getPropValue(clip, 'saturation', lt)} display={100} min={0} max={4} step={0.02} precision={0} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'saturation', lt, v), 'fsat')} />
            </Row>
            <Row label={t('hue')} extra={kfButton('hue')}>
              <NumberField value={getPropValue(clip, 'hue', lt)} min={-180} max={180} step={1} precision={0} suffix="°" onChange={(v) => updateClip((c) => writeProp(c, 'hue', lt, v), 'fhue')} />
            </Row>

            <div className="section-title">{x('Quick Filter Looks')}</div>
            <div className="preset-grid">
              <button className="preset" onClick={() => updateClip((c) => { c.filters = { blur: 0, brightness: 1, contrast: 1.08, saturation: 0, hue: 0 } })}>B&W</button>
              <button className="preset" onClick={() => updateClip((c) => { c.filters = { blur: 0, brightness: 1.04, contrast: 1.15, saturation: 1.35, hue: 0 } })}>{x('Vibrant')}</button>
              <button className="preset" onClick={() => updateClip((c) => { c.filters = { blur: 0, brightness: 1.05, contrast: 0.9, saturation: 0.8, hue: -8 } })}>{x('Warm Matte')}</button>
              <button className="preset" onClick={() => updateClip((c) => { c.filters = { blur: 0, brightness: 0.96, contrast: 1.2, saturation: 0.85, hue: 12 } })}>{x('Cool Cinema')}</button>
              <button className="preset" onClick={() => updateClip((c) => { c.filters = { blur: 12, brightness: 0.75, contrast: 1, saturation: 1.1, hue: 0 } })}>{x('Soft BG')}</button>
              <button className="preset" onClick={() => updateClip((c) => { c.filters = defaultFilters() })}>{x('Normal')}</button>
            </div>
          </div>
        )}

        {/* TEXT OR SHAPE STYLE */}
        {activeTab === 'style' && clip.type === 'text' && clip.text && (
          <div className="group">
            <h4>{t('text')}</h4>
            <div style={{ marginBottom: 8 }}>
              <textarea
                className="input"
                value={clip.text.content}
                onChange={(e) => updateClip((c) => {
                  if (c.text) {
                    c.text.content = e.target.value
                    c.name = e.target.value.slice(0, 24) || 'Text'
                  }
                }, 'txt_c')}
              />
            </div>
            <Row label={t('font')}>
              <select className="input" value={clip.text.fontFamily} onChange={(e) => updateClip((c) => { if (c.text) c.text.fontFamily = e.target.value })}>
                {FONT_FAMILIES.map((f) => (
                  <option key={f.family} value={f.family}>{f.family} ({f.script.toUpperCase()})</option>
                ))}
              </select>
            </Row>
            <Row label={t('size')}>
              <div className="pair">
                <NumberField value={clip.text.fontSize} min={8} max={600} step={1} precision={0} suffix="px" onChange={(v) => updateClip((c) => { if (c.text) c.text.fontSize = v }, 'txt_sz')} />
                <select className="input" value={clip.text.fontWeight} onChange={(e) => updateClip((c) => { if (c.text) c.text.fontWeight = Number(e.target.value) })}>
                  {[400, 500, 600, 700, 800].map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
            </Row>
            <Row label={t('align')}>
              <Seg
                value={clip.text.align}
                options={[{ value: 'left', label: 'L' }, { value: 'center', label: 'C' }, { value: 'right', label: 'R' }]}
                onChange={(v) => updateClip((c) => { if (c.text) c.text.align = v })}
              />
            </Row>
            <Row label={t('color')}>
              <ColorField value={clip.text.color} onChange={(v) => updateClip((c) => { if (c.text) c.text.color = v }, 'txt_col')} />
            </Row>
            <Row label={t('stroke')}>
              <div className="pair">
                <ColorField value={clip.text.strokeColor} onChange={(v) => updateClip((c) => { if (c.text) c.text.strokeColor = v }, 'txt_sc')} />
                <NumberField value={clip.text.strokeWidth} min={0} max={40} step={0.5} precision={1} suffix="px" onChange={(v) => updateClip((c) => { if (c.text) c.text.strokeWidth = v }, 'txt_sw')} />
              </div>
            </Row>
            <Row label={t('box')}>
              <ColorField value={clip.text.boxColor} allowEmpty onChange={(v) => updateClip((c) => { if (c.text) c.text.boxColor = v }, 'txt_bc')} />
            </Row>
            {clip.text.boxColor && (
              <Row label="Pad / Rad">
                <div className="pair">
                  <NumberField label="P" value={clip.text.boxPadding} min={0} max={100} step={1} precision={0} onChange={(v) => updateClip((c) => { if (c.text) c.text.boxPadding = v }, 'txt_bp')} />
                  <NumberField label="R" value={clip.text.boxRadius} min={0} max={80} step={1} precision={0} onChange={(v) => updateClip((c) => { if (c.text) c.text.boxRadius = v }, 'txt_br')} />
                </div>
              </Row>
            )}
            <Row label={t('spacing')}>
              <NumberField value={clip.text.letterSpacing} min={-20} max={80} step={0.5} precision={1} suffix="px" onChange={(v) => updateClip((c) => { if (c.text) c.text.letterSpacing = v }, 'txt_ls')} />
            </Row>
            <Row label={t('lineHeight')}>
              <NumberField value={clip.text.lineHeight} min={0.7} max={3} step={0.05} precision={2} onChange={(v) => updateClip((c) => { if (c.text) c.text.lineHeight = v }, 'txt_lh')} />
            </Row>
            <Row label="Karaoke">
              <input type="checkbox" checked={!!clip.text.karaoke} onChange={(e) => updateClip((c) => { if (c.text) c.text.karaoke = e.target.checked })} />
            </Row>
            {clip.text.karaoke && (
              <Row label="Highlight">
                <ColorField value={clip.text.highlightColor ?? '#f0b44c'} onChange={(v) => updateClip((c) => { if (c.text) c.text.highlightColor = v }, 'txt_hc')} />
              </Row>
            )}
          </div>
        )}

        {activeTab === 'style' && clip.type === 'character' && clip.character && (
          <div className="group">
            <h4>{x('Character Acting & Rig')}</h4>
            <Row label="Character">
              <select className="input" value={clip.character.characterId} onChange={(e) => updateClip((c) => { if (c.character) c.character.characterId = e.target.value })}>
                {CHARACTER_RIGS.map((r) => <option key={r.id} value={r.id}>{lang === 'bn' ? r.nameBn : r.name}</option>)}
              </select>
            </Row>
            <Row label="Expression">
              <select className="input" value={clip.character.expression} onChange={(e) => updateClip((c) => { if (c.character) c.character.expression = e.target.value as CharacterExpression })}>
                {(['neutral', 'happy', 'sad', 'fear', 'shock', 'angry', 'determined'] as CharacterExpression[]).map((ex) => (
                  <option key={ex} value={ex}>{ex}</option>
                ))}
              </select>
            </Row>
            <Row label="Gesture">
              <select className="input" value={clip.character.gesture} onChange={(e) => updateClip((c) => { if (c.character) c.character.gesture = e.target.value as CharacterGesture })}>
                {(['talk', 'idle', 'walk', 'point', 'phone_ear', 'headphones', 'folded', 'reach', 'hands_face', 'hold_note', 'hold_wallet', 'hold_case', 'wipe_eyes'] as CharacterGesture[]).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </Row>
            <Row label={lang === 'bn' ? 'অঙ্গভঙ্গি (Pose)' : 'Full-Body Pose'}>
              <select className="input" value={clip.character.pose ?? 'standing'} onChange={(e) => updateClip((c) => { if (c.character) c.character.pose = e.target.value as CharacterClipData['pose'] })}>
                <option value="standing">Standing (দাঁড়ানো)</option>
                <option value="walking">Walking (হাঁটা)</option>
                <option value="sitting_rickshaw">Sitting Rickshaw (রিকশায় বসা)</option>
                <option value="sitting_desk">Sitting Desk (চেয়ারে বসা)</option>
                <option value="sleeping">Sleeping / Nodding (ঘুমন্ত)</option>
                <option value="pedaling">Pedaling Rickshaw (প্যাডেল)</option>
                <option value="shocked_freeze">Shocked Freeze (স্তব্ধ)</option>
                <option value="offering_note">Offering Note (টাকা দেওয়া)</option>
              </select>
            </Row>
            <Row label={lang === 'bn' ? 'হাতের বস্তু' : 'Held Item'}>
              <select className="input" value={clip.character.heldItem ?? 'none'} onChange={(e) => updateClip((c) => { if (c.character) c.character.heldItem = e.target.value as CharacterClipData['heldItem'] })}>
                <option value="none">None</option>
                <option value="bag">Office Bag (কাঁধের ব্যাগ)</option>
                <option value="taka_note">100 Taka Note (১০০ টাকার নোট)</option>
                <option value="wallet">Wallet (মানিব্যাগ)</option>
                <option value="glasses_case">Glasses Case (চশমার খাপ)</option>
                <option value="phone">Smartphone (ফোন)</option>
              </select>
            </Row>
            <Row label={lang === 'bn' ? 'ফ্রেমিং (Shot)' : 'Shot Framing'}>
              <div className="pair" style={{ gap: 4 }}>
                {[
                  { id: 'full', label: 'Full', s: 1.08, y: Math.round(project.height * 0.44) },
                  { id: 'cowboy', label: 'Knee', s: 1.48, y: Math.round(project.height * 0.50) },
                  { id: 'mcu', label: 'MCU', s: 2.02, y: Math.round(project.height * 0.58) },
                  { id: 'cu', label: 'CU', s: 2.42, y: Math.round(project.height * 0.56) }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className="btn sm"
                    onClick={() => updateClip((c) => {
                      c.transform.scale = project.height >= project.width ? f.s : f.s * 0.65
                      c.transform.y = f.y
                    })}
                  >{f.label}</button>
                ))}
              </div>
            </Row>
            <Row label="Auto Lip-Sync">
              <input type="checkbox" checked={clip.character.talk} onChange={(e) => updateClip((c) => { if (c.character) c.character.talk = e.target.checked })} />
            </Row>
            <Row label="Head Tilt" extra={kfButton('headTilt')}>
              <NumberField value={getPropValue(clip, 'headTilt', lt)} min={-45} max={45} step={0.5} precision={1} suffix="°" onChange={(v) => updateClip((c) => writeProp(c, 'headTilt', lt, v), 'ch_ht')} />
            </Row>
            <Row label="Left Arm" extra={kfButton('armL')}>
              <NumberField value={getPropValue(clip, 'armL', lt)} min={-160} max={160} step={1} precision={0} suffix="°" onChange={(v) => updateClip((c) => writeProp(c, 'armL', lt, v), 'ch_al')} />
            </Row>
            <Row label="Right Arm" extra={kfButton('armR')}>
              <NumberField value={getPropValue(clip, 'armR', lt)} min={-160} max={160} step={1} precision={0} suffix="°" onChange={(v) => updateClip((c) => writeProp(c, 'armR', lt, v), 'ch_ar')} />
            </Row>
            <Row label="Eye Gaze" extra={kfButton('eyeX')}>
              <div className="pair">
                <NumberField label="X" value={getPropValue(clip, 'eyeX', lt)} min={-1} max={1} step={0.05} precision={2} onChange={(v) => updateClip((c) => writeProp(c, 'eyeX', lt, v), 'ch_ex')} />
                <NumberField label="Y" value={getPropValue(clip, 'eyeY', lt)} min={-1} max={1} step={0.05} precision={2} onChange={(v) => updateClip((c) => writeProp(c, 'eyeY', lt, v), 'ch_ey')} />
              </div>
            </Row>
            <Row label="Mouth Open" extra={kfButton('mouthOpen')}>
              <NumberField value={getPropValue(clip, 'mouthOpen', lt)} display={100} min={0} max={1} step={0.02} precision={0} suffix="%" onChange={(v) => updateClip((c) => writeProp(c, 'mouthOpen', lt, v), 'ch_mo')} />
            </Row>
            <Row label="Flip / Sweat">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="checkbox" checked={clip.character.flipX} onChange={(e) => updateClip((c) => { if (c.character) c.character.flipX = e.target.checked })} /> Flip
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="checkbox" checked={!!clip.character.sweat} onChange={(e) => updateClip((c) => { if (c.character) c.character.sweat = e.target.checked })} /> Sweat
                </label>
              </div>
            </Row>
          </div>
        )}

        {activeTab === 'style' && clip.type === 'environment' && clip.environment && (
          <div className="group">
            <h4>{x('Environment & Mood')}</h4>
            <Row label="Location">
              <select className="input" value={clip.environment.envId} onChange={(e) => updateClip((c) => { if (c.environment) c.environment.envId = e.target.value })}>
                {ENVIRONMENT_DEFS.map((env) => <option key={env.id} value={env.id}>{lang === 'bn' ? env.nameBn : env.name}</option>)}
              </select>
            </Row>
            <Row label="Mood">
              <select className="input" value={clip.environment.mood} onChange={(e) => updateClip((c) => { if (c.environment) c.environment.mood = e.target.value as EnvironmentClipData['mood'] })}>
                <option value="warm">Warm Plaster (সন্ধ্যা/ঘর)</option>
                <option value="night">1 AM Night (গভীর রাত)</option>
                <option value="dawn">Cold Dawn (ভোর)</option>
                <option value="day">Daylight (দিন)</option>
              </select>
            </Row>
            <Row label="Plane">
              <select className="input" value={clip.environment.layer} onChange={(e) => updateClip((c) => { if (c.environment) c.environment.layer = e.target.value as EnvironmentClipData['layer'] })}>
                <option value="bg">{x('Background')}</option>
                <option value="fg">{x('Foreground Rail/Motes')}</option>
                <option value="full">{x('Full (BG + FG)')}</option>
              </select>
            </Row>
            <Row label="Cam Zoom">
              <NumberField value={clip.environment.cameraZoom} display={100} min={-0.3} max={0.5} step={0.01} precision={1} suffix="%" onChange={(v) => updateClip((c) => { if (c.environment) c.environment.cameraZoom = v }, 'env_z')} />
            </Row>
            <Row label="Cam Pan X">
              <NumberField value={clip.environment.cameraPanX} min={-50} max={50} step={0.5} precision={1} suffix="px/s" onChange={(v) => updateClip((c) => { if (c.environment) c.environment.cameraPanX = v }, 'env_p')} />
            </Row>
            <Row label="Bulb Flicker">
              <input type="checkbox" checked={!!clip.environment.flicker} onChange={(e) => updateClip((c) => { if (c.environment) c.environment.flicker = e.target.checked })} />
            </Row>
          </div>
        )}

        {activeTab === 'style' && clip.type === 'prop' && clip.prop && (
          <div className="group">
            <h4>{lang === 'bn' ? 'গল্পের প্রপস ও এলিমেন্ট' : 'Storybook Prop'}</h4>
            <Row label={lang === 'bn' ? 'এলিমেন্ট' : 'Element'}>
              <select
                className="input"
                value={clip.prop.propId}
                onChange={(e) => {
                  const nextId = e.target.value
                  const def = STORY_PROP_MAP[nextId]
                  updateClip((c) => {
                    if (c.prop) {
                      c.prop.propId = nextId
                      c.prop.customText = def?.defaultCustomText ?? ''
                      if (def?.defaultLabel !== undefined) c.prop.label = def.defaultLabel
                      if (def) c.name = lang === 'bn' ? def.nameBn : def.name
                    }
                  })
                }}
              >
                {STORY_PROPS.map((p) => (
                  <option key={p.id} value={p.id}>{lang === 'bn' ? p.nameBn : p.name}</option>
                ))}
              </select>
            </Row>
            <Row label={lang === 'bn' ? 'নিচের লেবেল' : 'Label Pill'}>
              <input
                className="input"
                placeholder={lang === 'bn' ? 'যেমন: পুরোনো স্টিলের প্লেট' : 'Optional caption pill…'}
                value={clip.prop.label}
                onChange={(e) => updateClip((c) => { if (c.prop) c.prop.label = e.target.value }, 'pr_lbl')}
              />
            </Row>
            <Row label={lang === 'bn' ? 'ভেতরের লেখা' : 'Inner Text'}>
              <input
                className="input"
                placeholder={lang === 'bn' ? 'যেমন: ৳১০০০ / ১৫ / REC' : 'e.g. ৳1000 / 15 / REC'}
                value={clip.prop.customText}
                onChange={(e) => updateClip((c) => { if (c.prop) c.prop.customText = e.target.value }, 'pr_txt')}
              />
            </Row>
            <Row label={lang === 'bn' ? 'গতি (Motion)' : 'Anim Speed'}>
              <NumberField
                value={clip.prop.animSpeed}
                min={0}
                max={4}
                step={0.1}
                precision={1}
                suffix="×"
                onChange={(v) => updateClip((c) => { if (c.prop) c.prop.animSpeed = v }, 'pr_spd')}
              />
            </Row>
            <Row label="Flip X">
              <input
                type="checkbox"
                checked={clip.prop.flipX}
                onChange={(e) => updateClip((c) => { if (c.prop) c.prop.flipX = e.target.checked })}
              />
            </Row>
          </div>
        )}

        {activeTab === 'style' && clip.type === 'shape' && clip.shape && (
          <div className="group">
            <h4>{t('shapes')}</h4>
            <Row label={t('width')}>
              <NumberField value={clip.shape.width} min={2} max={4000} step={2} precision={0} suffix="px" onChange={(v) => updateClip((c) => { if (c.shape) c.shape.width = v }, 'sh_w')} />
            </Row>
            <Row label={t('height')}>
              <NumberField value={clip.shape.height} min={2} max={4000} step={2} precision={0} suffix="px" onChange={(v) => updateClip((c) => { if (c.shape) c.shape.height = v }, 'sh_h')} />
            </Row>
            <Row label={t('fill')}>
              <ColorField value={clip.shape.fill} onChange={(v) => updateClip((c) => { if (c.shape) c.shape.fill = v }, 'sh_f')} />
            </Row>
            <Row label={t('stroke')}>
              <div className="pair">
                <ColorField value={clip.shape.strokeColor} onChange={(v) => updateClip((c) => { if (c.shape) c.shape.strokeColor = v }, 'sh_sc')} />
                <NumberField value={clip.shape.strokeWidth} min={0} max={60} step={1} precision={0} onChange={(v) => updateClip((c) => { if (c.shape) c.shape.strokeWidth = v }, 'sh_sw')} />
              </div>
            </Row>
            {clip.shape.kind === 'rect' && (
              <Row label={t('radius')}>
                <NumberField value={clip.shape.radius} min={0} max={500} step={1} precision={0} onChange={(v) => updateClip((c) => { if (c.shape) c.shape.radius = v }, 'sh_r')} />
              </Row>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
