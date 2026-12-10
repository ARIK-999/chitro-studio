import { useEffect, useRef, useState, type ReactElement } from 'react'
import {
  CHARACTER_RIGS, ENVIRONMENT_DEFS, PROP_CATEGORIES, STORY_PROPS, TEXT_PRESETS,
  createCharacterClip, createEnvironmentClip, createMediaClip, createPropClip, createShapeClip, createTextClip, createTrack,
  drawEnvironmentLayer, drawRiggedCharacter, drawStoryProp,
  type Asset, type CharacterRigDef, type EnvironmentDef, type LibraryCategory, type PropCategory, type ShapeStyle, type StoryPropDef
} from '@core/index'
import type { LibraryItem } from '@core/node'
import { mediaUrl } from '../media'
import { useStore, type PanelTab } from '../store'
import { I } from './Icons'
import { useT, useTx } from './ui'

type CharFilter = 'all' | 'male' | 'female' | 'elder' | 'young_kid'

export function MediaPanel() {
  const t = useT()
  const x = useTx()
  const { project, panelTab, setPanelTab, mutate, playhead, select, lang, showToast } = useStore()
  const [library, setLibrary] = useState<LibraryItem[]>([])
  const [folders, setFolders] = useState<{ sfxDir: string; bgmDir: string; elementsDir: string }>({ sfxDir: '', bgmDir: '', elementsDir: '' })
  const [charFilter, setCharFilter] = useState<CharFilter>('all')
  const [charFraming, setCharFraming] = useState<'mcu' | 'full' | 'cu'>('full')
  const [propFilter, setPropFilter] = useState<PropCategory | 'all'>('all')
  const [search, setSearch] = useState('')
  const [playingAudio, setPlayingAudio] = useState<string | null>(null)
  const [previewEl] = useState(() => new Audio())

  const refreshLibrary = async () => {
    const [items, dirs] = await Promise.all([
      window.chitro.library.scan(),
      window.chitro.library.folders()
    ])
    setLibrary(items)
    setFolders({ sfxDir: dirs.sfxDir, bgmDir: dirs.bgmDir, elementsDir: dirs.elementsDir })
  }

  useEffect(() => {
    refreshLibrary()
    const unsub = window.chitro.library.onChanged(() => {
      refreshLibrary()
    })
    return () => {
      unsub()
      previewEl.pause()
    }
  }, [])

  const importFiles = async () => {
    const files = await window.chitro.media.pickFiles()
    if (!files.length) return
    const added: Asset[] = []
    for (const f of files) {
      const a = await window.chitro.media.asset(f, 'imported')
      if (a) added.push(a)
    }
    if (added.length) {
      mutate((p) => {
        for (const a of added) {
          if (!p.assets.some((x) => x.path === a.path)) p.assets.push(a)
        }
      })
      setPanelTab('imported')
    }
  }

  const addRiggedCharacter = (characterId: string) => {
    let newId = ''
    mutate((p) => {
      const clip = createCharacterClip(p, characterId, playhead, { duration: 5, framing: charFraming })
      newId = clip.id
      let target = p.tracks.find((tr) =>
        tr.kind === 'video' && (tr.name.toLowerCase().includes('character') || !tr.name.toLowerCase().includes('background')) &&
        !tr.locked && !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
      )
      if (!target) {
        target = createTrack('video', 'Characters')
        p.tracks.unshift(target)
      }
      target.clips.push(clip)
    })
    if (newId) select(newId)
  }

  const addStoryEnvironment = (envDef: EnvironmentDef) => {
    let newId = ''
    mutate((p) => {
      const clip = createEnvironmentClip(p, envDef.id, playhead, {
        duration: 6,
        name: lang === 'bn' ? envDef.nameBn : envDef.name,
        environment: { envId: envDef.id, layer: envDef.hasForeground ? 'full' : 'bg', mood: envDef.defaultMood, cameraPanX: 3, cameraZoom: 0.04 }
      })
      newId = clip.id
      let target = p.tracks.find((tr) =>
        tr.kind === 'video' && (tr.name.toLowerCase().includes('background') || tr.name.toLowerCase().includes('environment')) && !tr.locked &&
        !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
      )
      if (!target) {
        target = createTrack('video', 'Background')
        const firstAudio = p.tracks.findIndex((x) => x.kind === 'audio')
        if (firstAudio >= 0) p.tracks.splice(firstAudio, 0, target)
        else p.tracks.push(target)
      }
      target.clips.push(clip)
    })
    if (newId) select(newId)
  }

  const addAssetToTimeline = async (pathOrAsset: string | Asset, category: LibraryCategory) => {
    let asset: Asset | undefined = typeof pathOrAsset === 'string'
      ? project.assets.find((a) => a.path === pathOrAsset)
      : pathOrAsset
    if (!asset && typeof pathOrAsset === 'string') {
      asset = await window.chitro.media.asset(pathOrAsset, category)
    }
    if (!asset) return
    const finalAsset = asset
    let newId = ''
    mutate((p) => {
      let existing = p.assets.find((a) => a.path === finalAsset.path)
      if (!existing) {
        p.assets.push(finalAsset)
        existing = finalAsset
      }
      const clip = createMediaClip(p, existing, playhead)
      newId = clip.id
      const wantKind = existing.type === 'audio' ? 'audio' : 'video'
      let targetTrack = p.tracks.find((tr) =>
        tr.kind === wantKind && !tr.locked &&
        !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
      )
      if (!targetTrack) {
        targetTrack = createTrack(wantKind, wantKind === 'video' ? `Video ${p.tracks.filter((x) => x.kind === 'video').length + 1}` : `Audio ${p.tracks.filter((x) => x.kind === 'audio').length + 1}`)
        if (wantKind === 'video') p.tracks.unshift(targetTrack)
        else p.tracks.push(targetTrack)
      }
      targetTrack.clips.push(clip)
    })
    if (newId) select(newId)
  }

  const addTextPreset = (presetId?: string, sampleText?: string) => {
    let newId = ''
    mutate((p) => {
      const clip = createTextClip(p, sampleText ?? (lang === 'bn' ? 'নতুন টেক্সট' : 'New Text'), playhead, presetId)
      newId = clip.id
      let target = p.tracks.find((tr) =>
        tr.kind === 'video' && !tr.locked &&
        !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
      )
      if (!target) {
        target = createTrack('video', `Video ${p.tracks.filter((x) => x.kind === 'video').length + 1}`)
        p.tracks.unshift(target)
      }
      target.clips.push(clip)
    })
    if (newId) select(newId)
  }

  const addStoryProp = (propId: string) => {
    let newId = ''
    mutate((p) => {
      const clip = createPropClip(p, propId, playhead, { duration: 5, animIn: { presetId: 'pop', duration: 0.3 } })
      newId = clip.id
      let target = p.tracks.find((tr) =>
        tr.kind === 'video' && tr.name.toLowerCase().includes('prop') &&
        !tr.locked && !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
      )
      if (!target) {
        target = p.tracks.find((tr) =>
          tr.kind === 'video' && !tr.name.toLowerCase().includes('background') && !tr.name.toLowerCase().includes('environment') && !tr.name.toLowerCase().includes('subtitle') &&
          !tr.locked && !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
        )
      }
      if (!target) {
        target = createTrack('video', 'Props')
        const charIdx = p.tracks.findIndex((x) => x.name.toLowerCase().includes('character'))
        if (charIdx >= 0) p.tracks.splice(charIdx, 0, target)
        else p.tracks.unshift(target)
      }
      target.clips.push(clip)
    })
    if (newId) select(newId)
  }

  const addShape = (shape: Partial<ShapeStyle>, name: string) => {
    let newId = ''
    mutate((p) => {
      const clip = createShapeClip(p, shape, playhead, { name })
      newId = clip.id
      let target = p.tracks.find((tr) =>
        tr.kind === 'video' && !tr.locked &&
        !tr.clips.some((c) => !(clip.start + clip.duration <= c.start || clip.start >= c.start + c.duration))
      )
      if (!target) {
        target = createTrack('video', `Video ${p.tracks.filter((x) => x.kind === 'video').length + 1}`)
        p.tracks.unshift(target)
      }
      target.clips.push(clip)
    })
    if (newId) select(newId)
  }

  const togglePreviewAudio = (path: string) => {
    if (playingAudio === path) {
      previewEl.pause()
      setPlayingAudio(null)
    } else {
      previewEl.src = mediaUrl(path)
      previewEl.play().catch(() => undefined)
      previewEl.onended = () => setPlayingAudio(null)
      setPlayingAudio(path)
    }
  }

  const tabs: { id: PanelTab; label: string; icon: ReactElement }[] = [
    { id: 'characters', label: t('characters'), icon: <I.character /> },
    { id: 'environments', label: lang === 'bn' ? 'দৃশ্যপট' : 'Scenes', icon: <I.env /> },
    { id: 'sfx', label: t('sfx'), icon: <I.sfx /> },
    { id: 'audio', label: lang === 'bn' ? 'মিউজিক' : 'Music', icon: <I.music /> },
    { id: 'elements', label: t('elements'), icon: <I.shapes /> },
    { id: 'text', label: t('text'), icon: <I.text /> },
    { id: 'imported', label: lang === 'bn' ? 'ফাইল' : 'Media', icon: <I.folder /> }
  ]

  const q = search.trim().toLowerCase()
  const catItems = library.filter((it) => it.category === panelTab && (!q || it.name.toLowerCase().includes(q)))
  const importedItems = project.assets.filter((a) => !q || a.name.toLowerCase().includes(q))

  const filteredChars = CHARACTER_RIGS.filter((c) => {
    if (q && !c.name.toLowerCase().includes(q) && !c.nameBn.includes(q) && !c.description.toLowerCase().includes(q)) return false
    if (charFilter === 'male') return c.gender === 'male' && c.ageGroup !== 'elder' && c.ageGroup !== 'child'
    if (charFilter === 'female') return c.gender === 'female' && c.ageGroup !== 'elder' && c.ageGroup !== 'child'
    if (charFilter === 'elder') return c.ageGroup === 'elder' || c.ageGroup === 'middle'
    if (charFilter === 'young_kid') return c.ageGroup === 'child' || c.ageGroup === 'teen' || c.gender === 'animal'
    return true
  })

  const filteredProps = STORY_PROPS.filter((p) => {
    if (propFilter !== 'all' && p.category !== propFilter) return false
    if (q && !p.name.toLowerCase().includes(q) && !p.nameBn.includes(q) && !p.keywords.some((k) => k.toLowerCase().includes(q))) return false
    return true
  })

  const onDragStartItem = (e: React.DragEvent, payload: Record<string, unknown>) => {
    e.dataTransfer.setData('application/x-chitro-item', JSON.stringify(payload))
    e.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <aside className="panel left">
      <div className="media">
        <nav className="rail">
          {tabs.map((tb) => (
            <button type="button" key={tb.id} className={panelTab === tb.id ? 'on' : ''} onClick={() => setPanelTab(tb.id)}>
              {tb.icon}
              <span>{tb.label}</span>
            </button>
          ))}
        </nav>

        <div className="media-body">
          <div className="media-head">
            <div className="media-head-top">
              <h3>
                {panelTab === 'sfx' ? (lang === 'bn' ? 'সাউন্ড ইফেক্ট (SFX)' : 'Sound Effects (SFX)')
                  : panelTab === 'audio' ? (lang === 'bn' ? 'ব্যাকগ্রাউন্ড মিউজিক' : 'Background Music')
                    : tabs.find((x) => x.id === panelTab)?.label}
              </h3>
              {panelTab === 'imported' && (
                <button type="button" className="btn sm" onClick={importFiles}><I.upload /> {t('importFiles')}</button>
              )}
            </div>
            <input
              className="input"
              placeholder={t('search') + '…'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="media-scroll">
            {/* 20 RIGGED BENGALI STORYBOOK CHARACTERS */}
            {panelTab === 'characters' && (
              <>
                <div className="filter-pills">
                  <button type="button" className={`pill ${charFilter === 'all' ? 'on' : ''}`} onClick={() => setCharFilter('all')}>
                    {lang === 'bn' ? `সব (${CHARACTER_RIGS.length})` : `All (${CHARACTER_RIGS.length})`}
                  </button>
                  <button type="button" className={`pill ${charFilter === 'male' ? 'on' : ''}`} onClick={() => setCharFilter('male')}>
                    {lang === 'bn' ? 'পুরুষ' : 'Men'}
                  </button>
                  <button type="button" className={`pill ${charFilter === 'female' ? 'on' : ''}`} onClick={() => setCharFilter('female')}>
                    {lang === 'bn' ? 'নারী' : 'Women'}
                  </button>
                  <button type="button" className={`pill ${charFilter === 'elder' ? 'on' : ''}`} onClick={() => setCharFilter('elder')}>
                    {lang === 'bn' ? 'বয়স্ক' : 'Elders'}
                  </button>
                  <button type="button" className={`pill ${charFilter === 'young_kid' ? 'on' : ''}`} onClick={() => setCharFilter('young_kid')}>
                    {lang === 'bn' ? 'শিশু/কিশোর' : 'Kids'}
                  </button>
                </div>
                <div className="filter-pills" style={{ marginTop: 4 }}>
                  <button type="button" className={`pill ${charFraming === 'full' ? 'on' : ''}`} onClick={() => setCharFraming('full')}>
                    {lang === 'bn' ? 'ফুল বডি (পা পর্যন্ত)' : 'Full Body'}
                  </button>
                  <button type="button" className={`pill ${charFraming === 'mcu' ? 'on' : ''}`} onClick={() => setCharFraming('mcu')}>
                    {lang === 'bn' ? 'মিডিয়াম শট' : 'MCU'}
                  </button>
                  <button type="button" className={`pill ${charFraming === 'cu' ? 'on' : ''}`} onClick={() => setCharFraming('cu')}>
                    {lang === 'bn' ? 'ক্লোজ আপ' : 'Close-Up'}
                  </button>
                </div>

                <div className="grid">
                  {filteredChars.map((rig) => (
                    <div
                      key={rig.id}
                      className="tile"
                      draggable
                      onDragStart={(e) => onDragStartItem(e, { kind: 'rig-character', characterId: rig.id })}
                      onClick={() => addRiggedCharacter(rig.id)}
                      title={rig.description}
                    >
                      <div className="thumb" style={{ aspectRatio: '4 / 5', background: '#242622' }}>
                        <CharacterThumb rig={rig} />
                      </div>
                      <div className="label">{lang === 'bn' ? rig.nameBn : rig.name}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* 14 BENGALI STORYBOOK ENVIRONMENTS */}
            {panelTab === 'environments' && (
              <div className="grid">
                {ENVIRONMENT_DEFS.filter((e) => !q || e.name.toLowerCase().includes(q) || e.nameBn.includes(q)).map((env) => (
                  <div
                    key={env.id}
                    className="tile"
                    draggable
                    onDragStart={(e) => onDragStartItem(e, { kind: 'rig-environment', envId: env.id })}
                    onClick={() => addStoryEnvironment(env)}
                    title={env.name}
                  >
                    <div className="thumb cover" style={{ aspectRatio: '16 / 11' }}>
                      <EnvironmentThumb env={env} />
                    </div>
                    <div className="label">{lang === 'bn' ? env.nameBn : env.name}</div>
                  </div>
                ))}
              </div>
            )}

            {/* LIVE LOCAL FOLDER SYNC FOR SFX & BACKGROUND MUSIC */}
            {(panelTab === 'sfx' || panelTab === 'audio') && (
              <>
                <div className="sync-box">
                  <div className="sync-box-title">
                    <span>
                      {panelTab === 'sfx'
                        ? (lang === 'bn' ? 'লোকাল SFX ফোল্ডার (Live Sync)' : 'Local SFX Folder (Live Sync)')
                        : (lang === 'bn' ? 'লোকাল Music ফোল্ডার (Live Sync)' : 'Local Music Folder (Live Sync)')}
                    </span>
                    <span className="tag">{catItems.length} files</span>
                  </div>
                  <div className="sync-box-path" title={panelTab === 'sfx' ? folders.sfxDir : folders.bgmDir}>
                    {panelTab === 'sfx' ? folders.sfxDir : folders.bgmDir}
                  </div>
                  <div className="sync-box-actions">
                    <button
                      type="button"
                      className="btn sm"
                      style={{ flex: 1 }}
                      onClick={() => window.chitro.library.openFolder(panelTab === 'sfx' ? 'sfx' : 'audio')}
                    >
                      <I.folder /> {lang === 'bn' ? 'ফোল্ডার খুলুন (ফাইল রাখুন)' : 'Open Folder to Add Files'}
                    </button>
                    <button
                      type="button"
                      className="btn sm ghost"
                      onClick={async () => {
                        const chosen = await window.chitro.library.pickFolder(panelTab === 'sfx' ? 'sfx' : 'audio')
                        if (chosen) {
                          await refreshLibrary()
                          showToast(lang === 'bn' ? 'সিঙ্ক ফোল্ডার আপডেট হয়েছে' : 'Sync folder updated')
                        }
                      }}
                    >
                      {lang === 'bn' ? 'বদলান' : 'Change'}
                    </button>
                  </div>
                </div>

                {catItems.length === 0 ? (
                  <div className="empty">
                    {lang === 'bn'
                      ? 'এই ফোল্ডারে যেকোনো .mp3 বা .wav ফাইল রাখলেই অটো এখানে চলে আসবে।'
                      : 'Drop any .mp3 or .wav file into the folder above to sync automatically.'}
                  </div>
                ) : (
                  catItems.map((it) => (
                    <div
                      key={it.path}
                      className="list-item"
                      draggable
                      onDragStart={(e) => onDragStartItem(e, { kind: 'library', path: it.path, category: it.category })}
                      onDoubleClick={() => addAssetToTimeline(it.path, it.category)}
                    >
                      <button
                        type="button"
                        className="btn icon ghost sm"
                        onClick={(e) => { e.stopPropagation(); togglePreviewAudio(it.path) }}
                      >
                        {playingAudio === it.path ? <I.pause /> : <I.play />}
                      </button>
                      <span className="name" title={it.name}>{it.name}</span>
                      <button
                        type="button"
                        className="btn icon ghost sm"
                        onClick={(e) => { e.stopPropagation(); addAssetToTimeline(it.path, it.category) }}
                        title={x('Add to Timeline')}
                      >
                        <I.plus />
                      </button>
                    </div>
                  ))
                )}
              </>
            )}

            {/* TEXT TAB */}
            {panelTab === 'text' && (
              <>
                <button type="button" className="btn primary" style={{ width: '100%', marginBottom: 10 }} onClick={() => addTextPreset()}>
                  <I.plus /> {t('addText')}
                </button>
                <div className="section-title">{t('textPresets')} (বাংলা)</div>
                <div className="text-grid">
                  {TEXT_PRESETS.filter((p) => p.lang === 'bn' && (!q || p.name.toLowerCase().includes(q) || p.nameBn.includes(q))).map((p) => (
                    <div
                      key={p.id}
                      className="text-preset"
                      draggable
                      onDragStart={(e) => onDragStartItem(e, { kind: 'text', presetId: p.id, sample: p.sample })}
                      onClick={() => addTextPreset(p.id, p.sample)}
                      title={lang === 'bn' ? p.nameBn : p.name}
                      style={{
                        fontFamily: p.style.fontFamily,
                        fontWeight: p.style.fontWeight ?? 600,
                        color: p.style.color ?? '#fff',
                        fontSize: 14.5
                      }}
                    >
                      <span style={{
                        background: p.style.boxColor || 'transparent',
                        padding: p.style.boxColor ? '3px 7px' : 0,
                        borderRadius: p.style.boxRadius ?? 0
                      }}>
                        {p.sample}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="section-title">{t('textPresets')} (English)</div>
                <div className="text-grid">
                  {TEXT_PRESETS.filter((p) => p.lang === 'en' && (!q || p.name.toLowerCase().includes(q) || p.nameBn.includes(q))).map((p) => (
                    <div
                      key={p.id}
                      className="text-preset"
                      draggable
                      onDragStart={(e) => onDragStartItem(e, { kind: 'text', presetId: p.id, sample: p.sample })}
                      onClick={() => addTextPreset(p.id, p.sample)}
                      title={lang === 'bn' ? p.nameBn : p.name}
                      style={{
                        fontFamily: p.style.fontFamily,
                        fontWeight: p.style.fontWeight ?? 600,
                        fontStyle: p.style.italic ? 'italic' : 'normal',
                        color: p.style.color ?? '#fff',
                        fontSize: 13.5
                      }}
                    >
                      <span style={{
                        background: p.style.boxColor || 'transparent',
                        padding: p.style.boxColor ? '3px 7px' : 0,
                        borderRadius: p.style.boxRadius ?? 0
                      }}>
                        {p.sample}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ELEMENTS & 36 STORYBOOK PROPS TAB */}
            {panelTab === 'elements' && (
              <>
                <div className="filter-pills">
                  {PROP_CATEGORIES.map((cat) => (
                    <button
                      type="button"
                      key={cat.id}
                      className={`pill ${propFilter === cat.id ? 'on' : ''}`}
                      onClick={() => setPropFilter(cat.id)}
                    >
                      {lang === 'bn' ? cat.labelBn : cat.labelEn}
                    </button>
                  ))}
                </div>

                <div className="section-title">
                  {lang === 'bn' ? `গল্পের প্রপস ও এলিমেন্ট (${filteredProps.length})` : `Storybook Props (${filteredProps.length})`}
                </div>
                <div className="grid" style={{ marginBottom: 14 }}>
                  {filteredProps.map((prop) => (
                    <div
                      key={prop.id}
                      className="tile"
                      draggable
                      onDragStart={(e) => onDragStartItem(e, { kind: 'story-prop', propId: prop.id })}
                      onClick={() => addStoryProp(prop.id)}
                      title={lang === 'bn' ? prop.nameBn : prop.name}
                    >
                      <div className="thumb" style={{ aspectRatio: '4 / 3', background: '#262723' }}>
                        <PropThumb prop={prop} />
                      </div>
                      <div className="label">{lang === 'bn' ? prop.nameBn : prop.name}</div>
                    </div>
                  ))}
                </div>

                <div className="section-title">{t('shapes')}</div>
                <div className="grid cols-3" style={{ marginBottom: 14 }}>
                  <div
                    className="tile"
                    draggable
                    onDragStart={(e) => onDragStartItem(e, { kind: 'shape', shape: { kind: 'rect', width: 420, height: 240, fill: '#2563eb', radius: 12 }, name: 'Rectangle' })}
                    onClick={() => addShape({ kind: 'rect', width: 420, height: 240, fill: '#2563eb', radius: 12 }, 'Rectangle')}
                  >
                    <div className="thumb"><I.rect size={26} /></div>
                    <div className="label">Rect</div>
                  </div>
                  <div
                    className="tile"
                    draggable
                    onDragStart={(e) => onDragStartItem(e, { kind: 'shape', shape: { kind: 'ellipse', width: 280, height: 280, fill: '#eab308' }, name: 'Circle' })}
                    onClick={() => addShape({ kind: 'ellipse', width: 280, height: 280, fill: '#eab308' }, 'Circle')}
                  >
                    <div className="thumb"><I.circle size={26} /></div>
                    <div className="label">{x('Circle')}</div>
                  </div>
                  <div
                    className="tile"
                    draggable
                    onDragStart={(e) => onDragStartItem(e, { kind: 'shape', shape: { kind: 'line', width: 600, height: 6, fill: '#ffffff' }, name: 'Line' })}
                    onClick={() => addShape({ kind: 'line', width: 600, height: 6, fill: '#ffffff' }, 'Line')}
                  >
                    <div className="thumb"><I.line size={26} /></div>
                    <div className="label">Line</div>
                  </div>
                </div>

                <div className="sync-box">
                  <div className="sync-box-title">
                    <span>{lang === 'bn' ? 'লোকাল Elements ফোল্ডার (Live Sync)' : 'Local Elements Folder (Live Sync)'}</span>
                    <span className="tag">{catItems.length} files</span>
                  </div>
                  <div className="sync-box-path" title={folders.elementsDir}>
                    {folders.elementsDir}
                  </div>
                  <div className="sync-box-actions">
                    <button
                      type="button"
                      className="btn sm"
                      style={{ flex: 1 }}
                      onClick={() => window.chitro.library.openFolder('elements')}
                    >
                      <I.folder /> {lang === 'bn' ? 'ফোল্ডার খুলুন (.png/.svg রাখুন)' : 'Open Folder (.png/.svg)'}
                    </button>
                    <button
                      type="button"
                      className="btn sm ghost"
                      onClick={async () => {
                        const chosen = await window.chitro.library.pickFolder('elements')
                        if (chosen) {
                          await refreshLibrary()
                          showToast(lang === 'bn' ? 'সিঙ্ক ফোল্ডার আপডেট হয়েছে' : 'Sync folder updated')
                        }
                      }}
                    >
                      {lang === 'bn' ? 'বদলান' : 'Change'}
                    </button>
                  </div>
                </div>

                {catItems.length > 0 && (
                  <div className="grid">
                    {catItems.map((it) => (
                      <div
                        key={it.path}
                        className="tile"
                        draggable
                        onDragStart={(e) => onDragStartItem(e, { kind: 'library', path: it.path, category: it.category })}
                        onClick={() => addAssetToTimeline(it.path, it.category)}
                      >
                        <div className="thumb"><img src={mediaUrl(it.path)} alt={it.name} loading="lazy" /></div>
                        <div className="label">{it.name}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* PROJECT IMPORTED MEDIA */}
            {panelTab === 'imported' && (
              importedItems.length === 0 ? (
                <div className="empty">
                  <div style={{ marginBottom: 10 }}>{t('empty')}</div>
                  <button type="button" className="btn" onClick={importFiles}><I.upload /> {t('importFiles')}</button>
                </div>
              ) : (
                <div className="grid">
                  {importedItems.map((a) => (
                    <div
                      key={a.id}
                      className="tile"
                      draggable
                      onDragStart={(e) => onDragStartItem(e, { kind: 'asset', assetId: a.id })}
                      onClick={() => addAssetToTimeline(a, a.category ?? 'imported')}
                      title={`${a.name} (${a.type})`}
                    >
                      <div className="thumb">
                        {a.type === 'image' ? (
                          <img src={mediaUrl(a.path)} alt={a.name} />
                        ) : a.type === 'video' ? (
                          <video src={mediaUrl(a.path)} muted preload="metadata" />
                        ) : (
                          <I.music size={26} />
                        )}
                      </div>
                      <div className="label">{a.name}</div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}

function CharacterThumb({ rig }: { rig: CharacterRigDef }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = rig.isShadow ? '#262b33' : '#4a4639'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.save()
    ctx.translate(c.width / 2, c.height * 0.36)
    ctx.scale(0.148, 0.148)
    drawRiggedCharacter(ctx, {
      characterId: rig.id,
      expression: rig.id === 'char_nanu' || rig.id === 'char_dada' || rig.id === 'char_child_girl' ? 'happy' : 'neutral',
      gesture: 'idle',
      talk: false,
      eyeX: 0,
      eyeY: 0,
      headTilt: 0,
      armL: 0,
      armR: 0,
      mouthOpen: 0,
      flipX: false
    }, 0.2, 0)
    ctx.restore()
  }, [rig.id])
  return <canvas ref={ref} width={180} height={225} />
}

function EnvironmentThumb({ env }: { env: EnvironmentDef }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    drawEnvironmentLayer(ctx, c.width, c.height, {
      envId: env.id,
      layer: env.hasForeground ? 'full' : 'bg',
      mood: env.defaultMood,
      cameraPanX: 0,
      cameraZoom: 0
    }, 0)
  }, [env.id])
  return <canvas ref={ref} width={220} height={150} />
}

function PropThumb({ prop }: { prop: StoryPropDef }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    const darkProp = prop.category === 'mystery_tech' || prop.category === 'atmosphere'
    ctx.fillStyle = darkProp ? '#1c2026' : '#3d392f'
    ctx.fillRect(0, 0, c.width, c.height)
    const fit = Math.min((c.width * 0.80) / Math.max(120, prop.w), (c.height * 0.78) / Math.max(100, prop.h))
    ctx.save()
    ctx.translate(c.width / 2, c.height / 2)
    ctx.scale(fit, fit)
    drawStoryProp(ctx, {
      propId: prop.id,
      label: '',
      customText: prop.defaultCustomText ?? '',
      animSpeed: 1,
      flipX: false
    }, 0.35)
    ctx.restore()
  }, [prop.id])
  return <canvas ref={ref} width={200} height={150} />
}
