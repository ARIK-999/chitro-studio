// App-level editor actions shared by the menu bar, timeline toolbar and keyboard shortcuts.
import {
  buildSubtitleCues, createProject, findClip, toSrt, toVtt, pasteClip, rippleDelete, splitClip, uid,
  type Asset, type Clip, type Project
} from '@core/index'
import { renderStill } from './exporter'
import { useStore } from './store'

const L = (bn: string, en: string) => (useStore.getState().lang === 'bn' ? bn : en)
const toast = (bn: string, en: string) => useStore.getState().showToast(L(bn, en))

let clipboard: { clip: Clip; audio: boolean } | null = null
export const hasClipboard = () => clipboard !== null

/** Ask before throwing away unsaved work. */
export function confirmDiscard(): boolean {
  if (!useStore.getState().dirty) return true
  return window.confirm(L('সংরক্ষিত নয় এমন পরিবর্তন আছে। বাতিল করে এগিয়ে যাবেন?', 'You have unsaved changes. Discard them and continue?'))
}

export async function newProject(name: string) {
  if (!confirmDiscard()) return
  await window.chitro.project.unwatch()
  useStore.getState().setProject(createProject({ name }), null, true)
}

export async function openProject(path?: string) {
  if (!confirmDiscard()) return
  const res = await window.chitro.project.open(path)
  if (!res) return
  if ('error' in res) { useStore.getState().showToast(res.error); return }
  useStore.getState().setProject(res.project, res.path, true)
}

export async function saveProject(saveAs = false) {
  const st = useStore.getState()
  const saved = await window.chitro.project.save(st.project, st.path ?? undefined, saveAs)
  if (saved) {
    st.setPath(saved)
    st.markSaved()
    toast('সেভ হয়েছে', 'Saved')
  }
  return !!saved
}

export async function recoverAutosave(file: string) {
  if (!confirmDiscard()) return
  const res = await window.chitro.project.recover(file)
  if ('error' in res) { useStore.getState().showToast(res.error); return }
  await window.chitro.project.unwatch()
  useStore.getState().setProject(res.project as Project, null, true)
  useStore.setState({ dirty: true })
  toast('অটোসেভ থেকে পুনরুদ্ধার হয়েছে — এখন সেভ করুন', 'Recovered from autosave — save it now')
}

export async function importMedia() {
  const files = await window.chitro.media.pickFiles()
  if (!files.length) return
  const assets: Asset[] = []
  for (const f of files) {
    const a = await window.chitro.media.asset(f, 'imported')
    if (a) assets.push(a)
  }
  if (!assets.length) return
  const st = useStore.getState()
  st.mutate((p) => { for (const a of assets) if (!p.assets.some((x) => x.path === a.path)) p.assets.push(a) })
  st.setPanelTab('imported')
}

export async function exportCurrentFrame() {
  const st = useStore.getState()
  try {
    const png = await renderStill(st.project, st.playhead)
    const out = await window.chitro.exporter.savePng(`${st.project.name || 'frame'}-${st.playhead.toFixed(2)}s.png`, png)
    if (out) toast('ফ্রেম সেভ হয়েছে', 'Frame saved')
  } catch (e) {
    st.showToast(String(e))
  }
}

export function splitSelected() {
  const st = useStore.getState()
  if (!st.selectedClipId) return
  let rightId: string | null = null
  st.mutate((p) => { const r = splitClip(p, st.selectedClipId!, st.playhead); if (r) rightId = r.id })
  if (rightId) st.select(rightId)
}

export function duplicateSelected() {
  const st = useStore.getState()
  if (!st.selectedClipId) return
  let newId: string | null = null
  st.mutate((p) => {
    const f = findClip(p, st.selectedClipId!)
    if (!f || f.track.locked) return
    const copy = structuredClone(f.clip)
    copy.id = uid('clip')
    copy.start = f.clip.start + f.clip.duration
    f.track.clips.push(copy)
    newId = copy.id
  })
  if (newId) st.select(newId)
}

export function deleteSelected(ripple = false) {
  const st = useStore.getState()
  const id = st.selectedClipId
  if (!id) return
  let done = false
  st.mutate((p) => {
    const f = findClip(p, id)
    if (!f || f.track.locked) return
    if (ripple) done = rippleDelete(p, id)
    else { f.track.clips.splice(f.index, 1); done = true }
  })
  if (done) st.select(null)
  else toast('ট্র্যাকটি লক করা আছে', 'Track is locked')
}

export function copySelected(cut = false) {
  const st = useStore.getState()
  if (!st.selectedClipId) return
  const f = findClip(st.project, st.selectedClipId)
  if (!f) return
  clipboard = { clip: structuredClone(f.clip), audio: f.track.kind === 'audio' }
  toast(cut ? 'কাট করা হয়েছে' : 'কপি করা হয়েছে', cut ? 'Cut' : 'Copied')
  if (cut) deleteSelected(false)
}

export function pasteAtPlayhead() {
  if (!clipboard) return
  const st = useStore.getState()
  const sel = st.selectedClipId ? findClip(st.project, st.selectedClipId) : undefined
  const preferred = sel && (sel.track.kind === 'audio') === clipboard.audio ? sel.track.id : undefined
  let newId: string | null = null
  const src = clipboard
  st.mutate((p) => { newId = pasteClip(p, src.clip, preferred, st.playhead, src.audio)?.id ?? null })
  if (newId) st.select(newId)
  else toast('পেস্ট করার মতো আনলক ট্র্যাক নেই', 'No unlocked track to paste into')
}

export async function exportSubtitles(format: 'srt' | 'vtt') {
  const st = useStore.getState()
  const cues = buildSubtitleCues(st.project)
  if (!cues.length) { toast('কোনো সাবটাইটেল বা টেক্সট ক্লিপ নেই', 'No subtitle or text clips to export'); return }
  const out = await window.chitro.exporter.saveText(`${st.project.name || 'subtitles'}.${format}`, format, format === 'srt' ? toSrt(cues) : toVtt(cues))
  if (out) toast('সাবটাইটেল সেভ হয়েছে', `Saved ${cues.length} subtitle cue(s)`)
}
