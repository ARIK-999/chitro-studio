import { useEffect, useState } from 'react'
import {
  findClip, getPropValue, moveClipLayer, nextEditPoint, prevEditPoint, projectDuration, trimClipTo, uid, writeProp,
  type ExportSettings, type Project
} from '@core/index'
import {
  copySelected, deleteSelected, duplicateSelected, exportCurrentFrame, importMedia, newProject, openProject,
  pasteAtPlayhead, saveProject, splitSelected
} from './actions'
import { tr } from './i18n'
import { AutoStoryModal } from './components/AutoStoryModal'
import { ExportModal } from './components/ExportModal'
import { MediaPanel } from './components/MediaPanel'
import { PreviewCanvas } from './components/PreviewCanvas'
import { PropertiesPanel } from './components/PropertiesPanel'
import { Timeline } from './components/Timeline'
import { TopBar } from './components/TopBar'
import { useT } from './components/ui'
import { runExport } from './exporter'
import { useStore } from './store'

export function App() {
  const t = useT()
  const {
    theme, toast,
    setProject, setTheme, setLang, showToast
  } = useStore()
  const [timelineH, setTimelineH] = useState(300)
  const [helpOpen, setHelpOpen] = useState(false)
  const [autoStoryOpen, setAutoStoryOpen] = useState(false)

  // Headless CLI export support (#render)
  useEffect(() => {
    if (window.location.hash === '#render') {
      ;(async () => {
        const job = await window.chitro.headless.job()
        if (!job) { window.chitro.headless.done(false); return }
        window.chitro.headless.log(`Rendering "${job.project.name}" -> ${job.settings.output} (${job.settings.encoder})`)
        const res = await runExport(
          job.project as Project,
          job.settings as ExportSettings,
          (p) => window.chitro.headless.log(`Frame ${p.frame}/${p.frames} (${p.fps.toFixed(1)} fps)`),
          { cancelled: false }
        )
        if (!res.ok) window.chitro.headless.log(`Error: ${res.error}`)
        else window.chitro.headless.log(`Completed in ${(res.elapsed / 1000).toFixed(2)}s`)
        window.chitro.headless.done(res.ok)
      })()
      return
    }

    // Load user settings, any double-clicked .chitro file, & listen for live MCP file updates
    window.chitro.settings.get().then((s: { language?: 'bn' | 'en'; theme?: 'dark' | 'light' }) => {
      if (s.language) setLang(s.language)
      if (s.theme) setTheme(s.theme)
    })
    window.chitro.project.initial().then((res: { path: string; project: Project } | null) => {
      if (res) setProject(res.project, res.path, true)
    })
    const unsub = window.chitro.project.onExternalChange((p) => {
      setProject(p as Project, undefined, false)
      showToast(useStore.getState().lang === 'bn' ? 'বাইরের পরিবর্তন লোড হয়েছে (MCP)' : 'External change loaded (MCP)')
    })
    return unsub
  }, [])

  // Theme attribute on document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Autosave every 20 seconds when dirty
  useEffect(() => {
    const id = setInterval(() => {
      const st = useStore.getState()
      if (st.dirty) window.chitro.project.autosave(st.project)
    }, 20000)
    return () => clearInterval(id)
  }, [])

  // Warn before closing the window with unsaved work
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (useStore.getState().dirty) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [])

  // Tell the user once if crash-recovery copies exist
  useEffect(() => {
    if (window.location.hash === '#render') return
    window.chitro.project.autosaves().then((list) => {
      const fresh = list.find((a) => Date.now() - a.mtime < 24 * 3600 * 1000)
      if (fresh) showToast(useStore.getState().lang === 'bn' ? 'অটোসেভ করা কাজ পাওয়া গেছে — ফাইল ▸ অটোসেভ পুনরুদ্ধার' : 'Autosaved work found — File ▸ Recover autosave')
    }).catch(() => undefined)
  }, [])

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = async (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      const tag = el?.tagName
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable
      const st = useStore.getState()
      const mod = e.ctrlKey || e.metaKey
      const k = e.key.toLowerCase()

      // Let text fields keep their native undo/redo
      if (mod && k === 'z' && !e.shiftKey) { if (inInput) return; e.preventDefault(); st.undo(); return }
      if ((mod && k === 'y') || (mod && e.shiftKey && k === 'z')) { if (inInput) return; e.preventDefault(); st.redo(); return }
      if (mod && k === 's') { e.preventDefault(); await saveProject(e.shiftKey); return }
      if (mod && k === 'o') { e.preventDefault(); await openProject(); return }
      if (mod && k === 'n') { e.preventDefault(); await newProject(tr(st.lang, 'untitled')); return }
      if (mod && k === 'e' && e.shiftKey) { e.preventDefault(); await exportCurrentFrame(); return }
      if (mod && k === 'e') { e.preventDefault(); st.setExportOpen(true); return }
      if (mod && k === 'i') { e.preventDefault(); await importMedia(); return }
      if (mod && k === 'l') { e.preventDefault(); st.setLoop(!st.loop); return }
      if (e.key === 'F1') { e.preventDefault(); setHelpOpen(true); return }

      if (inInput) return

      if (mod && k === 'c') { e.preventDefault(); copySelected(false) }
      else if (mod && k === 'x') { e.preventDefault(); copySelected(true) }
      else if (mod && k === 'v') { e.preventDefault(); pasteAtPlayhead() }
      else if (mod && k === 'd') { if (st.selectedClipId) { e.preventDefault(); duplicateSelected() } }
      else if (mod && (e.key === ']' || e.key === '[')) {
        if (st.selectedClipId) {
          e.preventDefault()
          st.mutate((p) => { moveClipLayer(p, st.selectedClipId!, e.key === ']' ? 1 : -1) })
        }
      }
      else if (e.code === 'Space') { e.preventDefault(); st.setPlaying(!st.playing) }
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (st.selectedClipId) { e.preventDefault(); deleteSelected(e.shiftKey) }
      }
      else if (e.key === 'Escape') { st.select(null) }
      else if (k === 's' && !mod) { if (st.selectedClipId) { e.preventDefault(); splitSelected() } }
      else if (k === 'm' && !mod) {
        e.preventDefault()
        st.mutate((p) => { p.markers.push({ id: uid('mk'), t: +st.playhead.toFixed(3), label: 'M', color: '#f5b740' }) })
      }
      else if ((e.key === '[' || e.key === ']') && !mod) {
        if (st.selectedClipId) {
          e.preventDefault()
          st.mutate((p) => { trimClipTo(p, st.selectedClipId!, st.playhead, e.key === '[' ? 'start' : 'end') })
        }
      }
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.altKey) {
        // Alt+Arrows nudges the selected clip by 1px (Shift = 10px); keyframed clips get a keyframe at the playhead
        const f = st.selectedClipId ? findClip(st.project, st.selectedClipId) : undefined
        if (f && !f.track.locked && f.track.kind === 'video') {
          e.preventDefault()
          const step = e.shiftKey ? 10 : 1
          const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
          const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
          st.mutate((p) => {
            const fc = findClip(p, st.selectedClipId!)
            if (!fc) return
            const lt = Math.max(0, st.playhead - fc.clip.start)
            if (dx) writeProp(fc.clip, 'x', lt, getPropValue(fc.clip, 'x', lt) + dx)
            if (dy) writeProp(fc.clip, 'y', lt, getPropValue(fc.clip, 'y', lt) + dy)
          }, `nudge_${st.selectedClipId}`)
        }
      }
      else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        st.setPlaying(false)
        st.setPlayhead(Math.max(0, st.playhead - (e.shiftKey ? 1 : 1 / st.project.fps)))
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        st.setPlaying(false)
        st.setPlayhead(st.playhead + (e.shiftKey ? 1 : 1 / st.project.fps))
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        // Jump to previous / next clip edge or marker
        e.preventDefault()
        st.setPlaying(false)
        const to = e.key === 'ArrowUp' ? prevEditPoint(st.project, st.playhead) : nextEditPoint(st.project, st.playhead)
        if (to !== undefined) st.setPlayhead(to)
      } else if (e.key === 'Home') {
        st.setPlaying(false)
        st.setPlayhead(0)
      } else if (e.key === 'End') {
        st.setPlaying(false)
        st.setPlayhead(projectDuration(st.project))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (window.location.hash === '#render') {
    return <div style={{ padding: 20 }}>Headless Renderer Active…</div>
  }

  const onSplitterDown = (e: React.PointerEvent) => {
    const startY = e.clientY
    const startH = timelineH
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      setTimelineH(Math.max(160, Math.min(window.innerHeight - 220, startH - (ev.clientY - startY))))
    }
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
  }

  return (
    <div className="app" style={{ ['--timeline-h' as string]: `${timelineH}px` }}>
      <TopBar onOpenHelp={() => setHelpOpen(true)} onOpenAutoStory={() => setAutoStoryOpen(true)} />
      <MediaPanel />
      <PreviewCanvas />
      <PropertiesPanel />
      <div className="splitter" onPointerDown={onSplitterDown} />
      <Timeline />
      <ExportModal />
      <AutoStoryModal open={autoStoryOpen} onClose={() => setAutoStoryOpen(false)} />

      {helpOpen && (
        <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) setHelpOpen(false) }}>
          <div className="modal">
            <div className="modal-head">{t('shortcuts')} & MCP Server</div>
            <div className="modal-body" style={{ lineHeight: 1.7 }}>
              <div><b>Space</b> — Play / Pause &nbsp; <b>Ctrl+L</b> — Loop playback</div>
              <div><b>S</b> — Split selected clip at playhead</div>
              <div><b>[ / ]</b> — Trim selected clip start / end to playhead</div>
              <div><b>Delete</b> — Delete clip &nbsp; <b>Shift+Delete</b> — Ripple delete (close the gap)</div>
              <div><b>Ctrl+C / X / V</b> — Copy / Cut / Paste clip at playhead</div>
              <div><b>Ctrl+D</b> — Duplicate clip &nbsp; <b>Ctrl+[ / ]</b> — Send backward / bring forward</div>
              <div><b>Ctrl+Z / Ctrl+Y</b> — Undo / Redo</div>
              <div><b>← / →</b> — Step 1 frame (hold Shift for 1s)</div>
              <div><b>↑ / ↓</b> — Jump to previous / next clip edge or marker</div>
              <div><b>Home / End</b> — Go to start / end</div>
              <div><b>Alt + Arrows</b> — Nudge clip 1px (Shift = 10px)</div>
              <div><b>M</b> — Add marker (right-click a marker removes it, double-click renames it)</div>
              <div><b>Ctrl+I</b> — Import media &nbsp; <b>Ctrl+Shift+E</b> — Export current frame as PNG</div>
              <div><b>Ctrl + Scroll</b> on timeline — Timeline zoom &nbsp; <b>Esc</b> — Deselect</div>
              <div className="menu-sep" />
              <div style={{ color: 'var(--text-2)' }}>
                <b>Live MCP Sync:</b> Save a <code>.chitro</code> file, then edit that same file via Claude or Antigravity using the Chitro MCP server (<code>dist/mcp/index.cjs</code>). All AI edits reload into the editor automatically!
              </div>
              <div className="menu-sep" />
              <div style={{ color: 'var(--text-2)', fontSize: 12 }}>
                <b>Chitro Studio</b> — Created by <b>Ishraq Ahmed</b> (<code>@ARIK-999</code>) • <code>www.ishraqahmedarik.com</code> • <code>ishraqahmedarik@gmail.com</code> • MIT License
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn primary" onClick={() => setHelpOpen(false)}>{t('close')}</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
