import { useState } from 'react'
import { ASPECT_PRESETS, createProject, findClip, splitClip, uid, type Asset } from '@core/index'
import { useStore } from '../store'
import { I } from './Icons'
import { useOutsideClick, useT } from './ui'

export function TopBar(props: { onOpenHelp: () => void; onOpenAutoStory: () => void }) {
  const t = useT()
  const {
    project, path, dirty, lang, theme, past, future, selectedClipId, playhead,
    setProject, setPath, markSaved, undo, redo, mutate, select, setLang, setTheme, setExportOpen, showToast
  } = useStore()
  const [openMenu, setOpenMenu] = useState<'file' | 'edit' | 'view' | 'help' | null>(null)
  const menuRef = useOutsideClick(() => setOpenMenu(null))

  const doNew = () => {
    setOpenMenu(null)
    setProject(createProject({ name: t('untitled') }), null, true)
  }

  const doOpen = async () => {
    setOpenMenu(null)
    const res = await window.chitro.project.open()
    if (res) setProject(res.project, res.path, true)
  }

  const doSave = async (saveAs = false) => {
    setOpenMenu(null)
    const saved = await window.chitro.project.save(project, path ?? undefined, saveAs)
    if (saved) {
      setPath(saved)
      markSaved()
      showToast(t('saved'))
    }
  }

  const doImport = async () => {
    setOpenMenu(null)
    const files = await window.chitro.media.pickFiles()
    if (!files.length) return
    const assets: Asset[] = []
    for (const f of files) {
      const a = await window.chitro.media.asset(f, 'imported')
      if (a) assets.push(a)
    }
    if (assets.length) {
      mutate((p) => {
        for (const a of assets) {
          if (!p.assets.some((x) => x.path === a.path)) p.assets.push(a)
        }
      })
      useStore.getState().setPanelTab('imported')
    }
  }

  const doSplit = () => {
    setOpenMenu(null)
    if (!selectedClipId) return
    let newId: string | null = null
    mutate((p) => {
      const right = splitClip(p, selectedClipId, playhead)
      if (right) newId = right.id
    })
    if (newId) select(newId)
  }

  const doDuplicate = () => {
    setOpenMenu(null)
    if (!selectedClipId) return
    let newId: string | null = null
    mutate((p) => {
      const f = findClip(p, selectedClipId)
      if (!f) return
      const copy = structuredClone(f.clip)
      copy.id = uid('clip')
      copy.start = f.clip.start + f.clip.duration
      f.track.clips.push(copy)
      newId = copy.id
    })
    if (newId) select(newId)
  }

  const doDelete = () => {
    setOpenMenu(null)
    if (!selectedClipId) return
    mutate((p) => {
      const f = findClip(p, selectedClipId)
      if (f) f.track.clips.splice(f.index, 1)
    })
    select(null)
  }

  const currentAspect = ASPECT_PRESETS.find((a) => a.width === project.width && a.height === project.height)?.id ?? 'custom'

  return (
    <header className="topbar" ref={menuRef}>
      <span className="brand">Chitro Studio</span>

      {/* File Menu */}
      <div className={`menu ${openMenu === 'file' ? 'open' : ''}`}>
        <button type="button" className="menu-btn" onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}>{t('file')}</button>
        {openMenu === 'file' && (
          <div className="menu-list">
            <button type="button" className="menu-item" onClick={doNew}><span>{t('newProject')}</span><span className="kbd">Ctrl+N</span></button>
            <button type="button" className="menu-item" onClick={doOpen}><span>{t('open')}</span><span className="kbd">Ctrl+O</span></button>
            <div className="menu-sep" />
            <button type="button" className="menu-item" onClick={() => doSave(false)}><span>{t('save')}</span><span className="kbd">Ctrl+S</span></button>
            <button type="button" className="menu-item" onClick={() => doSave(true)}><span>{t('saveAs')}</span><span className="kbd">Ctrl+Shift+S</span></button>
            <div className="menu-sep" />
            <button type="button" className="menu-item" onClick={doImport}><span>{t('import')}</span><span className="kbd">Ctrl+I</span></button>
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); setExportOpen(true) }}><span>{t('export')}</span><span className="kbd">Ctrl+E</span></button>
          </div>
        )}
      </div>

      {/* Edit Menu */}
      <div className={`menu ${openMenu === 'edit' ? 'open' : ''}`}>
        <button type="button" className="menu-btn" onClick={() => setOpenMenu(openMenu === 'edit' ? null : 'edit')}>{t('edit')}</button>
        {openMenu === 'edit' && (
          <div className="menu-list">
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); undo() }}><span>{t('undo')}</span><span className="kbd">Ctrl+Z</span></button>
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); redo() }}><span>{t('redo')}</span><span className="kbd">Ctrl+Y</span></button>
            <div className="menu-sep" />
            <button type="button" className="menu-item" onClick={doSplit}><span>{t('split')}</span><span className="kbd">S</span></button>
            <button type="button" className="menu-item" onClick={doDuplicate}><span>{t('duplicate')}</span><span className="kbd">Ctrl+D</span></button>
            <button type="button" className="menu-item" onClick={doDelete}><span>{t('delete')}</span><span className="kbd">Del</span></button>
          </div>
        )}
      </div>

      {/* View Menu */}
      <div className={`menu ${openMenu === 'view' ? 'open' : ''}`}>
        <button type="button" className="menu-btn" onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}>{t('view')}</button>
        {openMenu === 'view' && (
          <div className="menu-list">
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); setTheme(theme === 'dark' ? 'light' : 'dark') }}>
              <span>{t('theme')}: {theme === 'dark' ? t('dark') : t('light')}</span>
            </button>
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); setLang(lang === 'bn' ? 'en' : 'bn') }}>
              <span>{t('language')}: {lang === 'bn' ? 'বাংলা' : 'English'}</span>
            </button>
            <div className="menu-sep" />
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); window.chitro.library.openFolder('sfx') }}>
              <span>{lang === 'bn' ? 'SFX ফোল্ডার খুলুন' : 'Open SFX Folder'}</span>
            </button>
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); window.chitro.library.openFolder('audio') }}>
              <span>{lang === 'bn' ? 'Background Music ফোল্ডার খুলুন' : 'Open Background Music Folder'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Help Menu */}
      <div className={`menu ${openMenu === 'help' ? 'open' : ''}`}>
        <button type="button" className="menu-btn" onClick={() => setOpenMenu(openMenu === 'help' ? null : 'help')}>{t('help')}</button>
        {openMenu === 'help' && (
          <div className="menu-list">
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); props.onOpenHelp() }}>
              <span>{t('shortcuts')} & MCP</span>
            </button>
          </div>
        )}
      </div>

      <div className="vsep" />

      <button type="button" className="btn ghost icon" title={t('undo')} disabled={!past.length} onClick={undo}><I.undo /></button>
      <button type="button" className="btn ghost icon" title={t('redo')} disabled={!future.length} onClick={redo}><I.redo /></button>

      <div className="vsep" />

      <button type="button" className="btn" onClick={props.onOpenAutoStory}>
        <I.character /> {lang === 'bn' ? 'অটো স্টোরি মেকার' : 'Story Maker'}
      </button>

      {/* ONLY this central bar is draggable window area so dropdowns and buttons never jam */}
      <div className="title-drag">
        <span>{project.name}{dirty ? ' *' : ''}{path ? ` — ${path.split(/[\\/]/).pop()}` : ''}</span>
      </div>

      <select
        className="input"
        style={{ width: 138 }}
        value={currentAspect}
        onChange={(e) => {
          const p = ASPECT_PRESETS.find((a) => a.id === e.target.value)
          if (!p) return
          mutate((proj) => {
            const rx = p.width / proj.width
            const ry = p.height / proj.height
            proj.width = p.width
            proj.height = p.height
            for (const tr of proj.tracks) {
              for (const c of tr.clips) {
                c.transform.x = Math.round(c.transform.x * rx)
                c.transform.y = Math.round(c.transform.y * ry)
              }
            }
          })
        }}
      >
        {ASPECT_PRESETS.map((a) => (
          <option key={a.id} value={a.id}>{a.id.toUpperCase()} ({a.width}×{a.height})</option>
        ))}
        {currentAspect === 'custom' && <option value="custom">{project.width}×{project.height}</option>}
      </select>

      <button type="button" className="btn" onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} title={t('language')}>
        {lang === 'bn' ? 'BN' : 'EN'}
      </button>

      <button type="button" className="btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={t('theme')}>
        {theme === 'dark' ? t('dark') : t('light')}
      </button>

      <button type="button" className="btn primary" onClick={() => setExportOpen(true)}>
        <I.download /> {t('export')}
      </button>
    </header>
  )
}
