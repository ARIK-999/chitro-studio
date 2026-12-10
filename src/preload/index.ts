import { contextBridge, ipcRenderer } from 'electron'

const api = {
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    set: (patch: Record<string, unknown>) => ipcRenderer.invoke('settings:set', patch)
  },
  media: {
    pickFiles: (): Promise<string[]> => ipcRenderer.invoke('dialog:import'),
    pickAudio: (): Promise<string | null> => ipcRenderer.invoke('dialog:audio'),
    asset: (path: string, category?: string) => ipcRenderer.invoke('media:asset', path, category),
    peaks: (path: string): Promise<number[]> => ipcRenderer.invoke('media:peaks', path),
    ttsElevenLabs: (opts: { text: string; voiceId?: string; apiKey?: string }): Promise<string> => ipcRenderer.invoke('tts:elevenlabs', opts)
  },
  library: {
    scan: () => ipcRenderer.invoke('library:scan'),
    folders: (): Promise<{ sfxDir: string; bgmDir: string; elementsDir: string; userLibDir: string }> => ipcRenderer.invoke('library:folders'),
    openFolder: (which: 'sfx' | 'audio' | 'elements' | 'all'): Promise<string> => ipcRenderer.invoke('library:open-folder', which),
    pickFolder: (which: 'sfx' | 'audio' | 'elements'): Promise<string | null> => ipcRenderer.invoke('library:pick-folder', which),
    openUserFolder: () => ipcRenderer.invoke('library:open-user-folder'),
    onChanged: (cb: () => void) => {
      const h = () => cb()
      ipcRenderer.on('library:changed', h)
      return () => { ipcRenderer.removeListener('library:changed', h) }
    }
  },
  project: {
    initial: () => ipcRenderer.invoke('project:initial'),
    open: (path?: string) => ipcRenderer.invoke('project:open', path),
    save: (project: unknown, path?: string, saveAs?: boolean) => ipcRenderer.invoke('project:save', project, path, saveAs),
    autosave: (project: unknown) => ipcRenderer.invoke('project:autosave', project),
    unwatch: (): Promise<void> => ipcRenderer.invoke('project:unwatch'),
    recent: (): Promise<string[]> => ipcRenderer.invoke('project:recent'),
    autosaves: (): Promise<{ file: string; name: string; mtime: number }[]> => ipcRenderer.invoke('project:autosaves'),
    recover: (file: string) => ipcRenderer.invoke('project:recover', file),
    onExternalChange: (cb: (p: unknown) => void) => {
      const h = (_e: unknown, p: unknown) => cb(p)
      ipcRenderer.on('project:external-change', h)
      return () => { ipcRenderer.removeListener('project:external-change', h) }
    }
  },
  exporter: {
    pick: (name: string, ext: string) => ipcRenderer.invoke('export:pick', name, ext),
    saveText: (name: string, ext: string, content: string): Promise<string | null> => ipcRenderer.invoke('export:text', name, ext, content),
    savePng: (name: string, data: Uint8Array): Promise<string | null> => ipcRenderer.invoke('export:png', name, data),
    encoders: () => ipcRenderer.invoke('export:encoders'),
    start: (project: unknown, settings: unknown) => ipcRenderer.invoke('export:start', project, settings),
    frame: (id: string, data: Uint8Array) => ipcRenderer.invoke('export:frame', id, data),
    finish: (id: string) => ipcRenderer.invoke('export:finish', id),
    cancel: (id: string) => ipcRenderer.invoke('export:cancel', id)
  },
  shell: { show: (p: string) => ipcRenderer.invoke('shell:show', p) },
  headless: {
    job: () => ipcRenderer.invoke('headless:job'),
    log: (line: string) => ipcRenderer.send('headless:log', line),
    done: (ok: boolean) => ipcRenderer.send('headless:done', ok)
  },
  platform: process.platform
}

contextBridge.exposeInMainWorld('chitro', api)
export type ChitroApi = typeof api
