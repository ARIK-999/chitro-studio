import { useEffect, useState } from 'react'
import { createProject, findClip, splitClip, uid, type ExportSettings, type Project } from '@core/index'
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
    project, path, theme, toast,
    setProject, setPath, markSaved, setTheme, setLang, showToast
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

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = async (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement)?.isContentEditable
      const st = useStore.getState()
      const mod = e.ctrlKey || e.metaKey

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); st.undo(); return }
      if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) { e.preventDefault(); st.redo(); return }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault()
        const saved = await window.chitro.project.save(st.project, st.path ?? undefined, e.shiftKey)
        if (saved) { setPath(saved); markSaved(); showToast(t('saved')) }
        return
      }
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        const res = await window.chitro.project.open()
        if (res) setProject(res.project, res.path, true)
        return
      }
      if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        setProject(createProject({ name: 'Untitled' }), null, true)
        return
      }
      if (mod && e.key.toLowerCase() === 'e') {
        e.preventDefault()
        st.setExportOpen(true)
        return
      }

      if (inInput) return

      if (e.code === 'Space') {
        e.preventDefault()
        st.setPlaying(!st.playing)
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (st.selectedClipId) {
          e.preventDefault()
          st.mutate((p) => {
            const f = findClip(p, st.selectedClipId!)
            if (f) f.track.clips.splice(f.index, 1)
          })
          st.select(null)
        }
      } else if (e.key.toLowerCase() === 's' && !mod) {
        if (st.selectedClipId) {
          e.preventDefault()
          let rightId: string | null = null
          st.mutate((p) => {
            const r = splitClip(p, st.selectedClipId!, st.playhead)
            if (r) rightId = r.id
          })
          if (rightId) st.select(rightId)
        }
      } else if (mod && e.key.toLowerCase() === 'd') {
        if (st.selectedClipId) {
          e.preventDefault()
          let newId: string | null = null
          st.mutate((p) => {
            const f = findClip(p, st.selectedClipId!)
            if (!f) return
            const copy = structuredClone(f.clip)
            copy.id = uid('clip')
            copy.start = f.clip.start + f.clip.duration
            f.track.clips.push(copy)
            newId = copy.id
          })
          if (newId) st.select(newId)
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        st.setPlaying(false)
        st.setPlayhead(Math.max(0, st.playhead - (e.shiftKey ? 1 : 1 / st.project.fps)))
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        st.setPlaying(false)
        st.setPlayhead(st.playhead + (e.shiftKey ? 1 : 1 / st.project.fps))
      } else if (e.key === 'Home') {
        st.setPlaying(false)
        st.setPlayhead(0)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [path, project])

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
              <div><b>Space</b> — Play / Pause</div>
              <div><b>S</b> — Split selected clip at playhead</div>
              <div><b>Delete / Backspace</b> — Delete selected clip</div>
              <div><b>Ctrl+D</b> — Duplicate clip</div>
              <div><b>Ctrl+Z / Ctrl+Y</b> — Undo / Redo</div>
              <div><b>← / →</b> — Step 1 frame (hold Shift for 1s)</div>
              <div><b>Ctrl + Scroll</b> on timeline — Timeline zoom</div>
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
