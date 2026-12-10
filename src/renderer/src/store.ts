import { create } from 'zustand'
import {
  createProject, findClip, normalizeProject, projectDuration, touch,
  type Clip, type Project
} from '@core/index'
import type { Lang } from './i18n'

export type PanelTab = 'characters' | 'environments' | 'sfx' | 'audio' | 'elements' | 'text' | 'imported'

interface HistoryEntry { project: Project; key?: string; at: number }

interface State {
  project: Project
  path: string | null
  dirty: boolean
  selectedClipId: string | null
  playhead: number
  playing: boolean
  /** loop playback back to the start when the end is reached */
  loop: boolean
  /** timeline zoom: px per second */
  zoom: number
  lang: Lang
  theme: 'dark' | 'light'
  panelTab: PanelTab
  past: HistoryEntry[]
  future: HistoryEntry[]
  exportOpen: boolean
  toast: string | null

  /** Mutate project with undo support. Same coalesceKey within 1.2s merges into one undo step. */
  mutate: (fn: (p: Project) => void, coalesceKey?: string) => void
  setProject: (p: Project, path?: string | null, resetHistory?: boolean) => void
  undo: () => void
  redo: () => void
  select: (id: string | null) => void
  setPlayhead: (t: number) => void
  setPlaying: (v: boolean) => void
  setLoop: (v: boolean) => void
  setZoom: (z: number) => void
  setLang: (l: Lang) => void
  setTheme: (t: 'dark' | 'light') => void
  setPanelTab: (t: PanelTab) => void
  setPath: (p: string | null) => void
  markSaved: () => void
  setExportOpen: (v: boolean) => void
  showToast: (msg: string) => void
}

const clone = <T,>(v: T): T => structuredClone(v)

export const useStore = create<State>((set, get) => ({
  project: createProject({ name: 'Untitled' }),
  path: null,
  dirty: false,
  selectedClipId: null,
  playhead: 0,
  playing: false,
  loop: false,
  zoom: 80,
  lang: 'bn',
  theme: 'dark',
  panelTab: 'characters',
  past: [],
  future: [],
  exportOpen: false,
  toast: null,

  mutate: (fn, key) => {
    const { project, past } = get()
    const now = Date.now()
    const last = past[past.length - 1]
    const coalesce = key && last && last.key === key && now - last.at < 1200
    const next = clone(project)
    fn(next)
    touch(next)
    set({
      project: next,
      dirty: true,
      future: [],
      past: coalesce ? [...past.slice(0, -1), { ...last, at: now }] : [...past.slice(-199), { project, key, at: now }]
    })
  },
  setProject: (p, path, resetHistory = true) => {
    const project = normalizeProject(p)
    set((s) => ({
      project,
      path: path === undefined ? s.path : path,
      dirty: false,
      past: resetHistory ? [] : [...s.past.slice(-199), { project: s.project, at: Date.now() }],
      future: resetHistory ? [] : s.future,
      selectedClipId: s.selectedClipId && findClip(project, s.selectedClipId) ? s.selectedClipId : null,
      playhead: Math.min(s.playhead, Math.max(0, projectDuration(project)))
    }))
  },
  undo: () => {
    const { past, project, future } = get()
    const prev = past[past.length - 1]
    if (!prev) return
    set((s) => ({ project: prev.project, past: past.slice(0, -1), future: [{ project, at: Date.now() }, ...future], dirty: true, selectedClipId: s.selectedClipId && findClip(prev.project, s.selectedClipId) ? s.selectedClipId : null }))
  },
  redo: () => {
    const { past, project, future } = get()
    const next = future[0]
    if (!next) return
    set((s) => ({ project: next.project, future: future.slice(1), past: [...past, { project, at: Date.now() }], dirty: true, selectedClipId: s.selectedClipId && findClip(next.project, s.selectedClipId) ? s.selectedClipId : null }))
  },
  select: (id) => set({ selectedClipId: id }),
  setPlayhead: (t) => set({ playhead: Math.max(0, t) }),
  setPlaying: (v) => set({ playing: v }),
  setLoop: (v) => set({ loop: v }),
  setZoom: (z) => set({ zoom: Math.max(8, Math.min(600, z)) }),
  setLang: (l) => { set({ lang: l }); window.chitro.settings.set({ language: l }) },
  setTheme: (t) => { set({ theme: t }); window.chitro.settings.set({ theme: t }) },
  setPanelTab: (t) => set({ panelTab: t }),
  setPath: (p) => set({ path: p }),
  markSaved: () => set({ dirty: false }),
  setExportOpen: (v) => set({ exportOpen: v }),
  showToast: (msg) => {
    set({ toast: msg })
    setTimeout(() => { if (get().toast === msg) set({ toast: null }) }, 2600)
  }
}))

export function useSelectedClip(): Clip | undefined {
  return useStore((s) => (s.selectedClipId ? findClip(s.project, s.selectedClipId)?.clip : undefined))
}
