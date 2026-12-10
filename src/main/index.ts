import { app, BrowserWindow, dialog, ipcMain, protocol, shell, Menu } from 'electron'
import { spawn, type ChildProcessWithoutNullStreams } from 'child_process'
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, watch, writeFileSync, type FSWatcher } from 'fs'
import { dirname, extname, join, resolve } from 'path'
import { Readable } from 'stream'
import { ENCODERS, buildFfmpegArgs } from '@core/encoders'
import { normalizeProject } from '@core/project'
import type { ExportSettings, Project } from '@core/types'
import { assetFromFile, audioPeaks, detectEncoders, ffmpegPath, scanLibrary } from '@core/node'

// ---------------------------------------------------------------------------
// CLI: headless render mode  (electron . --render project.json --out file.mp4 [--encoder h264_nvenc] [--quality high])
// ---------------------------------------------------------------------------
function argValue(name: string): string | undefined {
  const i = process.argv.indexOf(name)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const HEADLESS_PROJECT = argValue('--render')
const HEADLESS = !!HEADLESS_PROJECT
const INITIAL_PROJECT = !HEADLESS
  ? process.argv.slice(app.isPackaged ? 1 : 2).find((a) => !a.startsWith('-') && /\.(chitro|json)$/i.test(a) && existsSync(a))
  : undefined

protocol.registerSchemesAsPrivileged([
  { scheme: 'media', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true, bypassCSP: true } }
])

const ROOT = app.isPackaged ? process.resourcesPath : resolve(__dirname, '../..')
const WORKSPACE_SYNC_BASE = process.env.CHITRO_WORKSPACE || (!app.isPackaged ? ROOT : '')
const SETTINGS_FILE = () => join(app.getPath('userData'), 'settings.json')
const USER_LIBRARY = () => join(app.getPath('userData'), 'library')

interface Settings {
  language: 'bn' | 'en'
  theme: 'dark' | 'light'
  ffmpegPath?: string
  recent: string[]
  defaultEncoder?: string
  elevenLabsKey?: string
  pexelsKey?: string
  sfxFolder?: string
  bgmFolder?: string
  elementsFolder?: string
}

function defaultSfxDir(): string {
  if (WORKSPACE_SYNC_BASE && existsSync(WORKSPACE_SYNC_BASE)) {
    const ws = join(WORKSPACE_SYNC_BASE, 'SFX')
    mkdirSync(ws, { recursive: true })
    return ws
  }
  const doc = join(app.getPath('documents'), 'Chitro Studio', 'SFX')
  mkdirSync(doc, { recursive: true })
  return doc
}

function defaultBgmDir(): string {
  if (WORKSPACE_SYNC_BASE && existsSync(WORKSPACE_SYNC_BASE)) {
    const ws = join(WORKSPACE_SYNC_BASE, 'Background Music')
    mkdirSync(ws, { recursive: true })
    return ws
  }
  const doc = join(app.getPath('documents'), 'Chitro Studio', 'Background Music')
  mkdirSync(doc, { recursive: true })
  return doc
}

function defaultElementsDir(): string {
  if (WORKSPACE_SYNC_BASE && existsSync(WORKSPACE_SYNC_BASE)) {
    const ws = join(WORKSPACE_SYNC_BASE, 'Elements')
    mkdirSync(ws, { recursive: true })
    return ws
  }
  const doc = join(app.getPath('documents'), 'Chitro Studio', 'Elements')
  mkdirSync(doc, { recursive: true })
  return doc
}

function loadSettings(): Settings {
  try {
    const raw = JSON.parse(readFileSync(SETTINGS_FILE(), 'utf8'))
    return {
      language: app.getLocale().toLowerCase().startsWith('bn') ? 'bn' : 'en',
      theme: 'dark',
      recent: [],
      sfxFolder: defaultSfxDir(),
      bgmFolder: defaultBgmDir(),
      elementsFolder: defaultElementsDir(),
      ...raw
    }
  } catch {
    return {
      language: app.getLocale().toLowerCase().startsWith('bn') ? 'bn' : 'en',
      theme: 'dark',
      recent: [],
      sfxFolder: defaultSfxDir(),
      bgmFolder: defaultBgmDir(),
      elementsFolder: defaultElementsDir()
    }
  }
}
function saveSettings(s: Settings) {
  mkdirSync(dirname(SETTINGS_FILE()), { recursive: true })
  writeFileSync(SETTINGS_FILE(), JSON.stringify(s, null, 2))
}

let win: BrowserWindow | null = null

function mimeFor(p: string) {
  const e = extname(p).toLowerCase()
  return ({ '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.mkv': 'video/x-matroska', '.m4v': 'video/mp4',
    '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac', '.opus': 'audio/ogg',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.bmp': 'image/bmp' } as Record<string, string>)[e] ?? 'application/octet-stream'
}

/** media://local/<encoded absolute path> with HTTP Range support (needed for video seeking). */
function registerMediaProtocol() {
  protocol.handle('media', async (req) => {
    const url = new URL(req.url)
    const filePath = decodeURIComponent(url.pathname.replace(/^\//, ''))
    if (!existsSync(filePath)) return new Response('not found', { status: 404 })
    const size = statSync(filePath).size
    const headers: Record<string, string> = { 'Content-Type': mimeFor(filePath), 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' }
    const range = req.headers.get('range')
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range)
      const start = m && m[1] ? parseInt(m[1]) : 0
      const end = m && m[2] ? Math.min(parseInt(m[2]), size - 1) : size - 1
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`
      headers['Content-Length'] = String(end - start + 1)
      return new Response(Readable.toWeb(createReadStream(filePath, { start, end })) as ReadableStream, { status: 206, headers })
    }
    headers['Content-Length'] = String(size)
    return new Response(Readable.toWeb(createReadStream(filePath)) as ReadableStream, { status: 200, headers })
  })
}

function createWindow() {
  const s = loadSettings()
  const iconPath = existsSync(join(ROOT, 'icon.png')) ? join(ROOT, 'icon.png') : join(ROOT, 'build/icon.png')
  win = new BrowserWindow({
    width: 1600,
    height: 960,
    minWidth: 1100,
    minHeight: 680,
    show: !HEADLESS,
    icon: existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: s.theme === 'light' ? '#f4f4f4' : '#161616',
    titleBarStyle: 'hidden',
    titleBarOverlay: HEADLESS ? undefined : { color: s.theme === 'light' ? '#f5f5f5' : '#181818', symbolColor: s.theme === 'light' ? '#222222' : '#d4d4d4', height: 38 },
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      backgroundThrottling: false
    }
  })
  const hash = HEADLESS ? 'render' : ''
  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) win.loadURL(process.env['ELECTRON_RENDERER_URL'] + (hash ? '#' + hash : ''))
  else win.loadFile(join(__dirname, '../renderer/index.html'), { hash })
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' } })
}

// ---------------------------------------------------------------------------
// live folder watching for SFX & Background Music + project file watching
// ---------------------------------------------------------------------------
let libWatchers: FSWatcher[] = []
function watchLibraryFolders() {
  for (const w of libWatchers) {
    try { w.close() } catch { /* ignore */ }
  }
  libWatchers = []
  if (HEADLESS) return
  const s = loadSettings()
  const dirs = [
    s.sfxFolder || defaultSfxDir(),
    s.bgmFolder || defaultBgmDir(),
    s.elementsFolder || defaultElementsDir(),
    USER_LIBRARY()
  ]
  let debounce: NodeJS.Timeout | undefined
  for (const dir of dirs) {
    try {
      mkdirSync(dir, { recursive: true })
      const w = watch(dir, { recursive: false }, () => {
        clearTimeout(debounce)
        debounce = setTimeout(() => {
          win?.webContents.send('library:changed')
        }, 180)
      })
      libWatchers.push(w)
    } catch { /* ignore */ }
  }
}

let watcher: FSWatcher | null = null
let lastWrite = 0
function watchProject(path: string | null) {
  watcher?.close()
  watcher = null
  if (!path || !existsSync(path)) return
  let timer: NodeJS.Timeout | undefined
  watcher = watch(path, () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (Date.now() - lastWrite < 800) return
      try {
        const p = normalizeProject(JSON.parse(readFileSync(path, 'utf8')))
        win?.webContents.send('project:external-change', p)
      } catch { /* partial write, ignore */ }
    }, 150)
  })
}

// ---------------------------------------------------------------------------
// export sessions
// ---------------------------------------------------------------------------
interface ExportSession { proc: ChildProcessWithoutNullStreams; stderr: string; done: Promise<number> }
const sessions = new Map<string, ExportSession>()

function startExport(project: Project, settings: ExportSettings) {
  const built = buildFfmpegArgs(project, settings)
  mkdirSync(dirname(settings.output), { recursive: true })
  const proc = spawn(ffmpegPath(loadSettings().ffmpegPath), built.args, { windowsHide: true })
  const id = 'exp_' + Date.now().toString(36)
  const sess: ExportSession = { proc, stderr: '', done: new Promise((res) => proc.on('close', (c) => res(c ?? -1))) }
  proc.stderr.on('data', (d: Buffer) => { sess.stderr = (sess.stderr + d.toString()).slice(-8000) })
  proc.stdin.on('error', () => { /* ffmpeg died; reported on finish */ })
  sessions.set(id, sess)
  return { id, ...built }
}

function registerIpc() {
  ipcMain.handle('settings:get', () => loadSettings())
  ipcMain.handle('settings:set', (_e, patch: Partial<Settings>) => {
    const s = { ...loadSettings(), ...patch }
    saveSettings(s)
    if (patch.theme && win && !HEADLESS && process.platform === 'win32') {
      try {
        win.setTitleBarOverlay({
          color: s.theme === 'light' ? '#f5f5f5' : '#181818',
          symbolColor: s.theme === 'light' ? '#222222' : '#d4d4d4',
          height: 38
        })
      } catch { /* ignore */ }
    }
    if (patch.sfxFolder || patch.bgmFolder || patch.elementsFolder) watchLibraryFolders()
    return s
  })

  ipcMain.handle('dialog:import', async () => {
    const r = await dialog.showOpenDialog(win!, {
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Media', extensions: ['mp4', 'mov', 'mkv', 'webm', 'm4v', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'] }]
    })
    return r.canceled ? [] : r.filePaths
  })
  ipcMain.handle('dialog:audio', async () => {
    const r = await dialog.showOpenDialog(win!, {
      properties: ['openFile'],
      filters: [{ name: 'Audio / Voiceover', extensions: ['wav', 'mp3', 'm4a', 'ogg', 'aac', 'flac', 'opus'] }]
    })
    return r.canceled ? null : r.filePaths[0]
  })
  ipcMain.handle('tts:elevenlabs', async (_e, opts: { text: string; voiceId?: string; apiKey?: string }) => {
    const s = loadSettings()
    const key = opts.apiKey || s.elevenLabsKey
    if (!key) throw new Error('ElevenLabs API key not set. Add it in Story Maker or Settings.')
    if (opts.apiKey && opts.apiKey !== s.elevenLabsKey) saveSettings({ ...s, elevenLabsKey: opts.apiKey })
    const voiceId = opts.voiceId || 'pNInz6obpgDQGcFmaJgB' // Adam multilingual v2 default
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text: opts.text, model_id: 'eleven_multilingual_v2' })
    })
    if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status}: ${await res.text()}`)
    const buf = Buffer.from(await res.arrayBuffer())
    const outDir = join(app.getPath('userData'), 'voiceovers')
    mkdirSync(outDir, { recursive: true })
    const outFile = join(outDir, `tts_${Date.now()}.mp3`)
    writeFileSync(outFile, buf)
    return outFile
  })
  ipcMain.handle('media:asset', (_e, path: string, category?: string) => assetFromFile(path, (category as never) ?? 'imported', loadSettings().ffmpegPath))
  ipcMain.handle('media:peaks', (_e, path: string) => audioPeaks(path, 50, loadSettings().ffmpegPath))
  ipcMain.handle('library:scan', () => {
    const s = loadSettings()
    const sfxDir = s.sfxFolder || defaultSfxDir()
    const bgmDir = s.bgmFolder || defaultBgmDir()
    const elementsDir = s.elementsFolder || defaultElementsDir()
    mkdirSync(sfxDir, { recursive: true })
    mkdirSync(bgmDir, { recursive: true })
    mkdirSync(elementsDir, { recursive: true })
    return scanLibrary(
      [join(ROOT, 'library'), USER_LIBRARY()],
      [
        { dir: sfxDir, category: 'sfx' },
        { dir: bgmDir, category: 'audio' },
        { dir: elementsDir, category: 'elements' }
      ]
    )
  })
  ipcMain.handle('library:folders', () => {
    const s = loadSettings()
    return {
      sfxDir: s.sfxFolder || defaultSfxDir(),
      bgmDir: s.bgmFolder || defaultBgmDir(),
      elementsDir: s.elementsFolder || defaultElementsDir(),
      userLibDir: USER_LIBRARY()
    }
  })
  ipcMain.handle('library:open-folder', (_e, which: 'sfx' | 'audio' | 'elements' | 'all') => {
    const s = loadSettings()
    const target = which === 'sfx'
      ? (s.sfxFolder || defaultSfxDir())
      : which === 'audio'
        ? (s.bgmFolder || defaultBgmDir())
        : which === 'elements'
          ? (s.elementsFolder || defaultElementsDir())
          : USER_LIBRARY()
    mkdirSync(target, { recursive: true })
    shell.openPath(target)
    return target
  })
  ipcMain.handle('library:pick-folder', async (_e, which: 'sfx' | 'audio' | 'elements') => {
    const s = loadSettings()
    const cur = which === 'sfx'
      ? (s.sfxFolder || defaultSfxDir())
      : which === 'audio'
        ? (s.bgmFolder || defaultBgmDir())
        : (s.elementsFolder || defaultElementsDir())
    const r = await dialog.showOpenDialog(win!, { defaultPath: cur, properties: ['openDirectory'] })
    if (r.canceled || !r.filePaths[0]) return null
    const chosen = r.filePaths[0]
    if (which === 'sfx') saveSettings({ ...s, sfxFolder: chosen })
    else if (which === 'audio') saveSettings({ ...s, bgmFolder: chosen })
    else saveSettings({ ...s, elementsFolder: chosen })
    watchLibraryFolders()
    win?.webContents.send('library:changed')
    return chosen
  })
  ipcMain.handle('library:open-user-folder', () => { mkdirSync(USER_LIBRARY(), { recursive: true }); shell.openPath(USER_LIBRARY()) })

  /** Parse a project file; never throws (a corrupt file must not crash the IPC handler). */
  const readProjectFile = (file: string): { project: Project } | { error: string } => {
    try {
      return { project: normalizeProject(JSON.parse(readFileSync(file, 'utf8'))) }
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) }
    }
  }
  /** Write via temp file + rename so a crash mid-save can never leave a half-written project. */
  const writeFileAtomic = (file: string, data: string) => {
    const tmp = `${file}.tmp-${process.pid}`
    writeFileSync(tmp, data)
    try { renameSync(tmp, file) } catch (e) { try { unlinkSync(tmp) } catch { /* ignore */ } throw e }
  }
  const pushRecent = (path: string) => {
    const s = loadSettings()
    s.recent = [path, ...(s.recent ?? []).filter((x) => x !== path)].slice(0, 10)
    saveSettings(s)
  }
  const autosaveDir = () => join(app.getPath('userData'), 'autosave')

  ipcMain.handle('project:initial', () => {
    if (!INITIAL_PROJECT || !existsSync(INITIAL_PROJECT)) return null
    const abs = resolve(INITIAL_PROJECT)
    const r = readProjectFile(abs)
    if ('error' in r) return null
    watchProject(abs)
    return { path: abs, project: r.project }
  })
  ipcMain.handle('project:open', async (_e, path?: string) => {
    if (!path) {
      const r = await dialog.showOpenDialog(win!, { properties: ['openFile'], filters: [{ name: 'Chitro Project', extensions: ['chitro', 'json'] }] })
      if (r.canceled) return null
      path = r.filePaths[0]
    }
    if (!existsSync(path)) {
      const s = loadSettings(); s.recent = (s.recent ?? []).filter((x) => x !== path); saveSettings(s)
      return { error: `File not found: ${path}` }
    }
    const r = readProjectFile(path)
    if ('error' in r) return { error: `Could not open project: ${r.error}` }
    pushRecent(path)
    watchProject(path)
    return { path, project: r.project }
  })
  ipcMain.handle('project:unwatch', () => { watchProject(null) })
  ipcMain.handle('project:recent', () => (loadSettings().recent ?? []).filter((p) => existsSync(p)))
  ipcMain.handle('project:save', async (_e, project: Project, path?: string, saveAs?: boolean) => {
    if (!path || saveAs) {
      const r = await dialog.showSaveDialog(win!, { defaultPath: (project.name || 'project') + '.chitro', filters: [{ name: 'Chitro Project', extensions: ['chitro'] }] })
      if (r.canceled || !r.filePath) return null
      path = r.filePath
    }
    lastWrite = Date.now()
    writeFileAtomic(path, JSON.stringify(project, null, 2))
    pushRecent(path)
    watchProject(path)
    // The project is safely on disk now, so its crash-recovery copy is obsolete.
    try { unlinkSync(join(autosaveDir(), `${project.id}.chitro`)) } catch { /* none */ }
    return path
  })
  ipcMain.handle('project:autosave', (_e, project: Project) => {
    const dir = autosaveDir()
    mkdirSync(dir, { recursive: true })
    writeFileAtomic(join(dir, `${project.id}.chitro`), JSON.stringify(project))
    return true
  })
  ipcMain.handle('project:autosaves', () => {
    const dir = autosaveDir()
    if (!existsSync(dir)) return []
    return readdirSync(dir)
      .filter((f) => f.endsWith('.chitro'))
      .map((f) => {
        const file = join(dir, f)
        const r = readProjectFile(file)
        return 'project' in r ? { file, name: r.project.name, mtime: statSync(file).mtimeMs } : null
      })
      .filter((x): x is { file: string; name: string; mtime: number } => !!x)
      .sort((a, b) => b.mtime - a.mtime)
  })
  ipcMain.handle('project:recover', (_e, file: string) => {
    // Only files inside the autosave folder may be recovered.
    if (resolve(dirname(file)) !== resolve(autosaveDir())) return { error: 'Invalid recovery file' }
    const r = readProjectFile(file)
    return 'error' in r ? { error: r.error } : { project: r.project }
  })
  ipcMain.handle('export:text', async (_e, defaultName: string, ext: string, content: string) => {
    const r = await dialog.showSaveDialog(win!, { defaultPath: join(app.getPath('documents'), defaultName), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] })
    if (r.canceled || !r.filePath) return null
    writeFileSync(r.filePath, '\uFEFF' + content, 'utf8')
    return r.filePath
  })
  ipcMain.handle('export:png', async (_e, defaultName: string, data: Uint8Array) => {
    const r = await dialog.showSaveDialog(win!, { defaultPath: join(app.getPath('pictures'), defaultName), filters: [{ name: 'PNG', extensions: ['png'] }] })
    if (r.canceled || !r.filePath) return null
    writeFileSync(r.filePath, Buffer.from(data))
    return r.filePath
  })

  ipcMain.handle('export:pick', async (_e, defaultName: string, ext: string) => {
    const r = await dialog.showSaveDialog(win!, { defaultPath: join(app.getPath('videos'), defaultName), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] })
    return r.canceled ? null : r.filePath
  })
  ipcMain.handle('export:encoders', async () => {
    const support = await detectEncoders(ENCODERS.map((e) => e.id), loadSettings().ffmpegPath)
    return ENCODERS.map((e) => ({ ...e, available: support.find((s) => s.id === e.id)?.available ?? false }))
  })
  ipcMain.handle('export:start', (_e, project: Project, settings: ExportSettings) => startExport(project, settings))
  ipcMain.handle('export:frame', (_e, id: string, data: Uint8Array) => {
    const s = sessions.get(id)
    if (!s || s.proc.exitCode !== null) return false
    return new Promise<boolean>((res) => {
      if (s.proc.stdin.write(Buffer.from(data.buffer, data.byteOffset, data.byteLength))) res(true)
      else s.proc.stdin.once('drain', () => res(true))
    })
  })
  ipcMain.handle('export:finish', async (_e, id: string) => {
    const s = sessions.get(id)
    if (!s) return { ok: false, error: 'no session' }
    s.proc.stdin.end()
    const code = await s.done
    sessions.delete(id)
    return { ok: code === 0, error: code === 0 ? undefined : s.stderr.trim().split('\n').slice(-6).join('\n') }
  })
  ipcMain.handle('export:cancel', (_e, id: string) => {
    const s = sessions.get(id)
    if (s) { s.proc.kill('SIGKILL'); sessions.delete(id) }
  })
  ipcMain.handle('shell:show', (_e, p: string) => shell.showItemInFolder(p))

  // headless render helpers
  ipcMain.handle('headless:job', () => {
    if (!HEADLESS_PROJECT) return null
    const project = normalizeProject(JSON.parse(readFileSync(HEADLESS_PROJECT, 'utf8')))
    const out = argValue('--out') ?? HEADLESS_PROJECT.replace(/\.(chitro|json)$/i, '') + '.mp4'
    return {
      project,
      settings: {
        output: resolve(out),
        encoder: argValue('--encoder') ?? 'h264_nvenc',
        quality: (argValue('--quality') as ExportSettings['quality']) ?? 'high',
        start: argValue('--start') ? Number(argValue('--start')) : undefined,
        end: argValue('--end') ? Number(argValue('--end')) : undefined
      } satisfies ExportSettings
    }
  })
  ipcMain.on('headless:log', (_e, line: string) => process.stdout.write(line + '\n'))
  ipcMain.on('headless:done', (_e, ok: boolean) => app.exit(ok ? 0 : 1))
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  registerMediaProtocol()
  registerIpc()
  watchLibraryFolders()
  createWindow()
})

app.on('window-all-closed', () => app.quit())
