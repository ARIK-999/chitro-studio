import { useState } from 'react'
import { ASPECT_PRESETS, resizeProject } from '@core/index'
import {
  copySelected, deleteSelected, duplicateSelected, exportCurrentFrame, exportSubtitles, hasClipboard, importMedia, newProject, openProject,
  pasteAtPlayhead, recoverAutosave, saveProject, splitSelected
} from '../actions'
import { useStore } from '../store'
import { I } from './Icons'
import { useOutsideClick, useT } from './ui'

export function TopBar(props: { onOpenHelp: () => void; onOpenAutoStory: () => void }) {
  const t = useT()
  const {
    project, path, dirty, lang, theme, past, future, selectedClipId, loop,
    undo, redo, mutate, setLang, setTheme, setLoop, setExportOpen
  } = useStore()
  const [openMenu, setOpenMenu] = useState<'file' | 'edit' | 'view' | 'help' | null>(null)
  const menuRef = useOutsideClick(() => setOpenMenu(null))

  const [recent, setRecent] = useState<string[]>([])
  const [autosaves, setAutosaves] = useState<{ file: string; name: string; mtime: number }[]>([])
  const toggleFile = () => {
    if (openMenu !== 'file') {
      window.chitro.project.recent().then(setRecent).catch(() => undefined)
      window.chitro.project.autosaves().then(setAutosaves).catch(() => undefined)
    }
    setOpenMenu(openMenu === 'file' ? null : 'file')
  }
  const run = (fn: () => unknown) => () => { setOpenMenu(null); void fn() }
  const baseName = (p: string) => p.split(/[\\/]/).pop() ?? p

  const currentAspect = ASPECT_PRESETS.find((a) => a.width === project.width && a.height === project.height)?.id ?? 'custom'

  return (
    <header className="topbar" ref={menuRef}>
      <span className="brand">Chitro Studio</span>

      {/* File Menu */}
      <div className={`menu ${openMenu === 'file' ? 'open' : ''}`}>
        <button type="button" className="menu-btn" onClick={toggleFile}>{t('file')}</button>
        {openMenu === 'file' && (
          <div className="menu-list">
            <button type="button" className="menu-item" onClick={run(() => newProject(t('untitled')))}><span>{t('newProject')}</span><span className="kbd">Ctrl+N</span></button>
            <button type="button" className="menu-item" onClick={run(() => openProject())}><span>{t('open')}</span><span className="kbd">Ctrl+O</span></button>
            {recent.length > 0 && (
              <>
                <div className="menu-sep" />
                <div className="menu-label">{lang === 'bn' ? 'সাম্প্রতিক' : 'Open recent'}</div>
                {recent.slice(0, 6).map((r) => (
                  <button type="button" key={r} className="menu-item" title={r} onClick={run(() => openProject(r))}><span>{baseName(r)}</span></button>
                ))}
              </>
            )}
            {autosaves.length > 0 && (
              <>
                <div className="menu-sep" />
                <div className="menu-label">{lang === 'bn' ? 'অটোসেভ পুনরুদ্ধার' : 'Recover autosave'}</div>
                {autosaves.slice(0, 4).map((a) => (
                  <button type="button" key={a.file} className="menu-item" title={a.file} onClick={run(() => recoverAutosave(a.file))}>
                    <span>{a.name}</span><span className="kbd">{new Date(a.mtime).toLocaleString()}</span>
                  </button>
                ))}
              </>
            )}
            <div className="menu-sep" />
            <button type="button" className="menu-item" onClick={run(() => saveProject(false))}><span>{t('save')}</span><span className="kbd">Ctrl+S</span></button>
            <button type="button" className="menu-item" onClick={run(() => saveProject(true))}><span>{t('saveAs')}</span><span className="kbd">Ctrl+Shift+S</span></button>
            <div className="menu-sep" />
            <button type="button" className="menu-item" onClick={run(importMedia)}><span>{t('import')}</span><span className="kbd">Ctrl+I</span></button>
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); setExportOpen(true) }}><span>{t('export')}</span><span className="kbd">Ctrl+E</span></button>
            <button type="button" className="menu-item" onClick={run(exportCurrentFrame)}><span>{lang === 'bn' ? 'বর্তমান ফ্রেম PNG' : 'Export current frame (PNG)'}</span><span className="kbd">Ctrl+Shift+E</span></button>
            <button type="button" className="menu-item" onClick={run(() => exportSubtitles('srt'))}><span>{lang === 'bn' ? 'সাবটাইটেল এক্সপোর্ট (.srt)' : 'Export subtitles (.srt)'}</span></button>
            <button type="button" className="menu-item" onClick={run(() => exportSubtitles('vtt'))}><span>{lang === 'bn' ? 'সাবটাইটেল এক্সপোর্ট (.vtt)' : 'Export subtitles (.vtt)'}</span></button>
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
            <button type="button" className="menu-item" disabled={!selectedClipId} onClick={run(() => splitSelected())}><span>{t('split')}</span><span className="kbd">S</span></button>
            <button type="button" className="menu-item" disabled={!selectedClipId} onClick={run(() => copySelected(false))}><span>{lang === 'bn' ? 'কপি' : 'Copy'}</span><span className="kbd">Ctrl+C</span></button>
            <button type="button" className="menu-item" disabled={!selectedClipId} onClick={run(() => copySelected(true))}><span>{lang === 'bn' ? 'কাট' : 'Cut'}</span><span className="kbd">Ctrl+X</span></button>
            <button type="button" className="menu-item" disabled={!hasClipboard()} onClick={run(() => pasteAtPlayhead())}><span>{lang === 'bn' ? 'পেস্ট' : 'Paste at playhead'}</span><span className="kbd">Ctrl+V</span></button>
            <button type="button" className="menu-item" disabled={!selectedClipId} onClick={run(() => duplicateSelected())}><span>{t('duplicate')}</span><span className="kbd">Ctrl+D</span></button>
            <button type="button" className="menu-item" disabled={!selectedClipId} onClick={run(() => deleteSelected(false))}><span>{t('delete')}</span><span className="kbd">Del</span></button>
            <button type="button" className="menu-item" disabled={!selectedClipId} onClick={run(() => deleteSelected(true))}><span>{lang === 'bn' ? 'রিপল ডিলিট' : 'Ripple delete'}</span><span className="kbd">Shift+Del</span></button>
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
            <button type="button" className="menu-item" onClick={() => { setOpenMenu(null); setLoop(!loop) }}>
              <span>{lang === 'bn' ? 'লুপ প্লেব্যাক' : 'Loop playback'}: {loop ? 'ON' : 'OFF'}</span><span className="kbd">Ctrl+L</span>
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
          mutate((proj) => resizeProject(proj, p.width, p.height))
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
