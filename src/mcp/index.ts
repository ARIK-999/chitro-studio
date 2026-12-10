// Chitro Studio Standard MCP Server (stdio) — compatible with Claude Desktop, Claude Code & Antigravity
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { spawn } from 'child_process'
import { createServer, request as httpRequest, type ServerResponse } from 'http'
import { existsSync, mkdirSync, readFileSync, statSync, watchFile, writeFileSync } from 'fs'
import { homedir, tmpdir } from 'os'
import { dirname, extname, join, resolve } from 'path'

import {
  ANIMATABLE_PROPS, ANIMATION_PRESETS, ASPECT_PRESETS, CHARACTER_RIGS, EASE_NAMES, ENCODERS, ENVIRONMENT_DEFS, STORY_PROPS, TEXT_PRESETS,
  buildAutoStoryProject, createCharacterClip, createEnvironmentClip, createMediaClip, createProject, createPropClip, createShapeClip, createTextClip, createTrack,
  findClip, normalizeProject, projectDuration, removeKeyframe, setKeyframe, splitClip, touch, uid,
  type AnimProp, type Asset, type CharacterExpression, type CharacterGesture, type CharacterHeldItem, type CharacterPose, type EaseName, type LibraryCategory, type Project
} from '../core/index'
import { assetFromFile, audioPeaks, detectEncoders, scanLibrary } from '../core/node'

const APP_ROOT = resolve(__dirname, '../..')
const PACKAGED_EXE = resolve(__dirname, '../../Chitro Studio.exe')
const LIBRARY_ROOT = existsSync(resolve(__dirname, '../library'))
  ? resolve(__dirname, '../library')
  : join(APP_ROOT, 'library')
const WORKSPACE_SYNC =
  process.env.CHITRO_WORKSPACE ||
  (existsSync(join(APP_ROOT, 'SFX')) ? APP_ROOT : join(homedir(), 'Documents', 'Chitro Studio'))
const EXTRA_SYNC_DIRS = [
  { dir: join(WORKSPACE_SYNC, 'SFX'), category: 'sfx' as const },
  { dir: join(WORKSPACE_SYNC, 'Background Music'), category: 'audio' as const },
  { dir: join(WORKSPACE_SYNC, 'Elements'), category: 'elements' as const }
]

let activePath: string | null = null
let activeProject: Project = createProject({ name: 'MCP Project' })
const LIVE_PORT = 4848
const sseClients = new Set<ServerResponse>()
const activityLog: Array<{ tool: string; detail: string; time: string }> = []
let activeTool = 'IDLE'
let activeDetail = 'চীত্র স্টুডিও MCP প্রস্তুত — এজেন্ট কাজের জন্য অপেক্ষায়।'
let focusTime = 0
let renderStatus = ''
let isMonitorHost = false

function pushLiveState(opts: { tool?: string; detail?: string; focus?: number; render?: string; sendProject?: boolean } = {}) {
  if (opts.tool) activeTool = opts.tool
  if (opts.detail) activeDetail = opts.detail
  if (typeof opts.focus === 'number') focusTime = opts.focus
  if (opts.render !== undefined) renderStatus = opts.render
  if (opts.tool || opts.detail) {
    const now = new Date().toLocaleTimeString('en-GB', { hour12: false })
    activityLog.push({ tool: activeTool, detail: activeDetail, time: now })
    if (activityLog.length > 80) activityLog.shift()
  }

  const payload = {
    activeTool,
    activeDetail,
    focusTime,
    renderStatus,
    activePath,
    activityLog,
    ...(opts.sendProject !== false ? { project: activeProject } : {})
  }

  if (isMonitorHost) {
    const dataStr = `data: ${JSON.stringify(payload)}\n\n`
    for (const res of sseClients) {
      try { res.write(dataStr) } catch { sseClients.delete(res) }
    }
  } else {
    // Forward event to already-running host on port 4848 if another MCP instance owns it
    try {
      const body = JSON.stringify(payload)
      const req = httpRequest({
        hostname: '127.0.0.1', port: LIVE_PORT, path: '/api/push', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
      }, () => {})
      req.on('error', () => {})
      req.write(body)
      req.end()
    } catch { /* ignore */ }
  }
}

function startLiveMonitorServer() {
  const htmlCandidates = [
    join(__dirname, 'mcp-live.html'),
    join(WORKSPACE_SYNC, 'mcp-live.html'),
    join(APP_ROOT, 'mcp-live.html')
  ]
  const engineCandidates = [
    join(__dirname, 'preview-engine.js'),
    join(APP_ROOT, 'dist/mcp/preview-engine.js')
  ]

  const srv = createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

    const url = new URL(req.url || '/', `http://127.0.0.1:${LIVE_PORT}`)
    if (url.pathname === '/' || url.pathname === '/mcp-live.html') {
      const hp = htmlCandidates.find((p) => existsSync(p))
      if (!hp) { res.writeHead(404); res.end('mcp-live.html not found'); return }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(readFileSync(hp, 'utf8'))
      return
    }
    if (url.pathname === '/preview-engine.js') {
      const ep = engineCandidates.find((p) => existsSync(p))
      if (!ep) { res.writeHead(404); res.end('// preview-engine.js not found'); return }
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' })
      res.end(readFileSync(ep, 'utf8'))
      return
    }
    if (url.pathname === '/api/state') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ activeTool, activeDetail, focusTime, renderStatus, activePath, activityLog, project: activeProject }))
      return
    }
    if (url.pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
      })
      sseClients.add(res)
      res.write(`data: ${JSON.stringify({ activeTool, activeDetail, focusTime, renderStatus, activePath, activityLog, project: activeProject })}\n\n`)
      req.on('close', () => sseClients.delete(res))
      return
    }
    if (url.pathname === '/api/push' && req.method === 'POST') {
      let buf = ''
      req.on('data', (d) => { buf += d.toString() })
      req.on('end', () => {
        try {
          const msg = JSON.parse(buf)
          if (msg.project) activeProject = normalizeProject(msg.project)
          if (msg.activePath !== undefined) activePath = msg.activePath
          if (msg.activeTool) activeTool = msg.activeTool
          if (msg.activeDetail) activeDetail = msg.activeDetail
          if (typeof msg.focusTime === 'number') focusTime = msg.focusTime
          if (msg.renderStatus !== undefined) renderStatus = msg.renderStatus
          if (Array.isArray(msg.activityLog) && msg.activityLog.length) {
            const latest = msg.activityLog[msg.activityLog.length - 1]
            activityLog.push(latest)
            if (activityLog.length > 80) activityLog.shift()
          } else if (msg.activeTool || msg.activeDetail) {
            activityLog.push({ tool: activeTool, detail: activeDetail, time: new Date().toLocaleTimeString('en-GB', { hour12: false }) })
          }
          const out = `data: ${JSON.stringify({ activeTool, activeDetail, focusTime, renderStatus, activePath, activityLog, project: activeProject })}\n\n`
          for (const c of sseClients) { try { c.write(out) } catch { sseClients.delete(c) } }
        } catch { /* ignore bad payload */ }
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}')
      })
      return
    }
    if (url.pathname === '/api/media') {
      const fp = url.searchParams.get('path')
      if (!fp || !existsSync(fp) || !statSync(fp).isFile()) { res.writeHead(404); res.end(); return }
      const ext = extname(fp).toLowerCase()
      const mime = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.svg' ? 'image/svg+xml' : ext === '.mp3' ? 'audio/mpeg' : ext === '.wav' ? 'audio/wav' : 'application/octet-stream'
      res.writeHead(200, { 'Content-Type': mime })
      res.end(readFileSync(fp))
      return
    }
    res.writeHead(404); res.end('Not found')
  })

  srv.on('error', () => { isMonitorHost = false })
  srv.listen(LIVE_PORT, '127.0.0.1', () => { isMonitorHost = true })
}

function loadOrActive(filePath?: string): { project: Project; path: string | null } {
  if (filePath) {
    const abs = resolve(filePath)
    if (existsSync(abs)) {
      activeProject = normalizeProject(JSON.parse(readFileSync(abs, 'utf8')))
    }
    activePath = abs
  }
  return { project: activeProject, path: activePath }
}

function commit(project: Project, filePath?: string | null, tool = 'edit_project', detail = '', focus?: number) {
  touch(project)
  const target = filePath ?? activePath
  if (target) {
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, JSON.stringify(project, null, 2))
  }
  pushLiveState({ tool, detail: detail || `Saved ${target ?? project.name}`, focus, sendProject: true })
}

function ok(data: unknown) {
  return { content: [{ type: 'text' as const, text: typeof data === 'string' ? data : JSON.stringify(data, null, 2) }] }
}

function fail(msg: string) {
  return { isError: true, content: [{ type: 'text' as const, text: msg }] }
}

const server = new McpServer({
  name: 'chitro-studio',
  version: '1.2.0'
})

// 1. Project lifecycle
server.tool(
  'create_project',
  'Create a new Chitro Studio video/animation project (.chitro JSON). If filePath is open in the desktop editor, it syncs live.',
  {
    name: z.string().default('Untitled'),
    aspect: z.enum(['16:9', '9:16', '1:1', '4:5', '4k', '720p']).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    fps: z.number().int().min(12).max(120).default(30),
    background: z.string().default('#000000'),
    filePath: z.string().describe('Optional .chitro path on disk to save and live-sync with editor').optional()
  },
  async ({ name, aspect, width, height, fps, background, filePath }) => {
    const preset = aspect ? ASPECT_PRESETS.find((a) => a.id === aspect) : undefined
    activeProject = createProject({
      name,
      width: width ?? preset?.width ?? 1920,
      height: height ?? preset?.height ?? 1080,
      fps,
      background
    })
    activePath = filePath ? resolve(filePath) : null
    commit(activeProject, activePath)
    return ok({ message: 'Project created', path: activePath, project: activeProject })
  }
)

server.tool(
  'open_project',
  'Open an existing .chitro or .json project file from disk and make it the active project.',
  { filePath: z.string().describe('Absolute or relative path to .chitro file') },
  async ({ filePath }) => {
    const abs = resolve(filePath)
    if (!existsSync(abs)) return fail(`File not found: ${abs}`)
    const { project } = loadOrActive(abs)
    return ok({ path: abs, duration: projectDuration(project), tracks: project.tracks.length, assets: project.assets.length, project })
  }
)

server.tool(
  'save_project',
  'Save the active project to disk (.chitro).',
  { filePath: z.string().optional() },
  async ({ filePath }) => {
    if (filePath) activePath = resolve(filePath)
    if (!activePath) return fail('No filePath specified and project has not been saved yet.')
    commit(activeProject, activePath)
    return ok({ saved: activePath, duration: projectDuration(activeProject) })
  }
)

server.tool(
  'get_project',
  'Inspect the active project structure (canvas, duration, tracks, clips, assets, keyframes).',
  { filePath: z.string().optional() },
  async ({ filePath }) => {
    const { project, path } = loadOrActive(filePath)
    return ok({ path, duration: projectDuration(project), project })
  }
)

server.tool(
  'set_project_settings',
  'Update project name, resolution/aspect ratio, fps, or background color.',
  {
    name: z.string().optional(),
    aspect: z.enum(['16:9', '9:16', '1:1', '4:5', '4k', '720p']).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    fps: z.number().int().min(12).max(120).optional(),
    background: z.string().optional(),
    filePath: z.string().optional()
  },
  async ({ name, aspect, width, height, fps, background, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const pr = aspect ? ASPECT_PRESETS.find((a) => a.id === aspect) : undefined
    if (name !== undefined) project.name = name
    if (pr) { project.width = pr.width; project.height = pr.height }
    if (width !== undefined) project.width = width & ~1
    if (height !== undefined) project.height = height & ~1
    if (fps !== undefined) project.fps = fps
    if (background !== undefined) project.background = background
    commit(project, path)
    return ok({ width: project.width, height: project.height, fps: project.fps, background: project.background })
  }
)

// 2. Presets & Starter Library discovery
server.tool(
  'list_presets',
  'List all built-in animation presets (48 transitions & loops), Bangla/English text presets (14), easings, and video encoders (NVENC/CPU).',
  {},
  async () => {
    const encSupport = await detectEncoders(ENCODERS.map((e) => e.id))
    return ok({
      animationPresets: ANIMATION_PRESETS.map((p) => ({ id: p.id, name: p.name, nameBn: p.nameBn, category: p.category, defaultDuration: p.duration })),
      textPresets: TEXT_PRESETS.map((p) => ({ id: p.id, name: p.name, nameBn: p.nameBn, lang: p.lang, sample: p.sample })),
      easings: EASE_NAMES,
      animatableProperties: ANIMATABLE_PROPS,
      characterRigs: CHARACTER_RIGS.map((c) => ({ id: c.id, name: c.name, nameBn: c.nameBn, gender: c.gender, ageGroup: c.ageGroup, description: c.description })),
      storybookEnvironments: ENVIRONMENT_DEFS,
      storyProps: STORY_PROPS.map((p) => ({
        id: p.id,
        name: p.name,
        nameBn: p.nameBn,
        category: p.category,
        defaultLabel: p.defaultLabel,
        defaultCustomText: p.defaultCustomText,
        keywords: p.keywords
      })),
      encoders: ENCODERS.map((e) => ({ ...e, available: encSupport.find((s) => s.id === e.id)?.available ?? false }))
    })
  }
)

server.tool(
  'list_library_assets',
  'Browse built-in starter media library items across categories: characters, environments, sfx, audio, elements.',
  { category: z.enum(['characters', 'environments', 'sfx', 'audio', 'elements']).optional() },
  async ({ category }) => {
    const items = scanLibrary([LIBRARY_ROOT], EXTRA_SYNC_DIRS)
    return ok(category ? items.filter((i) => i.category === category) : items)
  }
)

// 3. Tracks & Assets
server.tool(
  'add_track',
  'Add a video or audio track to the timeline.',
  {
    kind: z.enum(['video', 'audio']),
    name: z.string().optional(),
    position: z.enum(['top', 'bottom']).default('top'),
    filePath: z.string().optional()
  },
  async ({ kind, name, position, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const tr = createTrack(kind, name)
    if (position === 'top') project.tracks.unshift(tr)
    else project.tracks.push(tr)
    commit(project, path)
    return ok(tr)
  }
)

server.tool(
  'import_asset',
  'Import a media file (video, image, SVG, audio) from disk into the project assets.',
  {
    mediaPath: z.string().describe('Path to media file on disk'),
    category: z.enum(['characters', 'environments', 'sfx', 'audio', 'elements', 'imported']).default('imported'),
    filePath: z.string().optional()
  },
  async ({ mediaPath, category, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const abs = resolve(mediaPath)
    if (!existsSync(abs)) return fail(`Media file not found: ${abs}`)
    let existing = project.assets.find((a) => a.path === abs)
    if (!existing) {
      const a = assetFromFile(abs, category as LibraryCategory)
      if (!a) return fail(`Unsupported media extension: ${abs}`)
      project.assets.push(a)
      existing = a
      commit(project, path)
    }
    return ok(existing)
  }
)

// 4. Clips (Media, Text, Shape)
server.tool(
  'add_media_clip',
  'Place an imported asset (or direct media file path) onto a timeline track.',
  {
    assetIdOrPath: z.string().describe('Asset ID (ast_...) or path to media file on disk'),
    start: z.number().min(0).default(0),
    duration: z.number().positive().optional(),
    inPoint: z.number().min(0).optional(),
    trackId: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    scale: z.number().positive().optional(),
    volume: z.number().min(0).max(2).optional(),
    animIn: z.string().describe('Animation preset id for entrance').optional(),
    animOut: z.string().describe('Animation preset id for exit').optional(),
    animLoop: z.string().describe('Animation preset id for loop').optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    let asset = project.assets.find((a) => a.id === args.assetIdOrPath || a.path === resolve(args.assetIdOrPath))
    if (!asset) {
      const abs = resolve(args.assetIdOrPath)
      if (!existsSync(abs)) return fail(`Asset or file not found: ${args.assetIdOrPath}`)
      asset = assetFromFile(abs, 'imported')
      if (!asset) return fail(`Unsupported media file: ${abs}`)
      project.assets.push(asset)
    }
    const wantKind = asset.type === 'audio' ? 'audio' : 'video'
    let track = args.trackId ? project.tracks.find((t) => t.id === args.trackId) : project.tracks.find((t) => t.kind === wantKind && !t.locked)
    if (!track) {
      track = createTrack(wantKind)
      if (wantKind === 'video') project.tracks.unshift(track)
      else project.tracks.push(track)
    }
    const clip = createMediaClip(project, asset, args.start)
    if (args.duration !== undefined) clip.duration = args.duration
    if (args.inPoint !== undefined) clip.inPoint = args.inPoint
    if (args.x !== undefined) clip.transform.x = args.x
    if (args.y !== undefined) clip.transform.y = args.y
    if (args.scale !== undefined) clip.transform.scale = args.scale
    if (args.volume !== undefined) clip.volume = args.volume
    if (args.animIn) clip.animIn = { presetId: args.animIn, duration: 0.5 }
    if (args.animOut) clip.animOut = { presetId: args.animOut, duration: 0.5 }
    if (args.animLoop) clip.animLoop = { presetId: args.animLoop, duration: 1.5 }
    track.clips.push(clip)
    commit(project, path)
    return ok({ trackId: track.id, clip })
  }
)

server.tool(
  'add_text_clip',
  'Add a Bangla or English styled text clip to the timeline with optional preset and animations.',
  {
    content: z.string(),
    start: z.number().min(0).default(0),
    duration: z.number().positive().default(4),
    presetId: z.string().describe('Optional text preset ID, e.g. bn-headline, bn-subtitle, en-title, en-caption-pop').optional(),
    trackId: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    fontSize: z.number().positive().optional(),
    fontFamily: z.string().optional(),
    color: z.string().optional(),
    boxColor: z.string().optional(),
    animIn: z.string().optional(),
    animOut: z.string().optional(),
    animLoop: z.string().optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    let track = args.trackId ? project.tracks.find((t) => t.id === args.trackId) : project.tracks.find((t) => t.kind === 'video' && !t.locked)
    if (!track) { track = createTrack('video'); project.tracks.unshift(track) }
    const clip = createTextClip(project, args.content, args.start, args.presetId, { duration: args.duration })
    if (args.x !== undefined) clip.transform.x = args.x
    if (args.y !== undefined) clip.transform.y = args.y
    if (args.fontSize !== undefined && clip.text) clip.text.fontSize = args.fontSize
    if (args.fontFamily !== undefined && clip.text) clip.text.fontFamily = args.fontFamily
    if (args.color !== undefined && clip.text) clip.text.color = args.color
    if (args.boxColor !== undefined && clip.text) clip.text.boxColor = args.boxColor
    if (args.animIn) clip.animIn = { presetId: args.animIn, duration: 0.5 }
    if (args.animOut) clip.animOut = { presetId: args.animOut, duration: 0.5 }
    if (args.animLoop) clip.animLoop = { presetId: args.animLoop, duration: 1.5 }
    track.clips.push(clip)
    commit(project, path)
    return ok({ trackId: track.id, clip })
  }
)

server.tool(
  'add_shape_clip',
  'Add a rectangle, ellipse/circle, or line graphic clip to a video track.',
  {
    kind: z.enum(['rect', 'ellipse', 'line']).default('rect'),
    start: z.number().min(0).default(0),
    duration: z.number().positive().default(4),
    width: z.number().positive().default(400),
    height: z.number().positive().default(240),
    fill: z.string().default('#3d7eff'),
    radius: z.number().min(0).default(0),
    x: z.number().optional(),
    y: z.number().optional(),
    trackId: z.string().optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    let track = args.trackId ? project.tracks.find((t) => t.id === args.trackId) : project.tracks.find((t) => t.kind === 'video' && !t.locked)
    if (!track) { track = createTrack('video'); project.tracks.unshift(track) }
    const clip = createShapeClip(project, { kind: args.kind, width: args.width, height: args.height, fill: args.fill, radius: args.radius }, args.start, { duration: args.duration })
    if (args.x !== undefined) clip.transform.x = args.x
    if (args.y !== undefined) clip.transform.y = args.y
    track.clips.push(clip)
    commit(project, path)
    return ok({ trackId: track.id, clip })
  }
)

server.tool(
  'update_clip',
  'Modify a clip timing, transform, filters/effects, speed, volume, fades, or animation presets.',
  {
    clipId: z.string(),
    name: z.string().optional(),
    start: z.number().min(0).optional(),
    duration: z.number().positive().optional(),
    speed: z.number().min(0.1).max(16).optional(),
    volume: z.number().min(0).max(2).optional(),
    fadeIn: z.number().min(0).optional(),
    fadeOut: z.number().min(0).optional(),
    transform: z.object({
      x: z.number().optional(),
      y: z.number().optional(),
      scale: z.number().optional(),
      scaleX: z.number().optional(),
      scaleY: z.number().optional(),
      rotation: z.number().optional(),
      opacity: z.number().min(0).max(1).optional()
    }).optional(),
    filters: z.object({
      blur: z.number().min(0).optional(),
      brightness: z.number().min(0).optional(),
      contrast: z.number().min(0).optional(),
      saturation: z.number().min(0).optional(),
      hue: z.number().optional()
    }).optional(),
    animIn: z.object({ presetId: z.string(), duration: z.number().positive() }).nullable().optional(),
    animOut: z.object({ presetId: z.string(), duration: z.number().positive() }).nullable().optional(),
    animLoop: z.object({ presetId: z.string(), duration: z.number().positive() }).nullable().optional(),
    textContent: z.string().optional(),
    character: z.object({
      expression: z.enum(['neutral', 'happy', 'sad', 'fear', 'shock', 'angry', 'determined']).optional(),
      gesture: z.enum(['talk', 'idle', 'walk', 'point', 'phone_ear', 'headphones', 'folded', 'reach', 'hands_face', 'hold_note', 'hold_wallet', 'hold_case', 'wipe_eyes']).optional(),
      pose: z.enum(['standing', 'walking', 'sitting_rickshaw', 'sitting_desk', 'sleeping', 'pedaling', 'shocked_freeze', 'offering_note']).optional(),
      heldItem: z.enum(['none', 'taka_note', 'wallet', 'glasses_case', 'bag', 'phone']).optional(),
      talk: z.boolean().optional(),
      sweat: z.boolean().optional(),
      eyeX: z.number().optional(),
      eyeY: z.number().optional(),
      headTilt: z.number().optional()
    }).optional(),
    prop: z.object({
      propId: z.string().optional(),
      label: z.string().optional(),
      customText: z.string().optional(),
      animSpeed: z.number().min(0).max(5).optional(),
      flipX: z.boolean().optional()
    }).optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    const found = findClip(project, args.clipId)
    if (!found) return fail(`Clip not found: ${args.clipId}`)
    const c = found.clip
    if (args.name !== undefined) c.name = args.name
    if (args.start !== undefined) c.start = args.start
    if (args.duration !== undefined) c.duration = args.duration
    if (args.speed !== undefined) c.speed = args.speed
    if (args.volume !== undefined) c.volume = args.volume
    if (args.fadeIn !== undefined) c.fadeIn = args.fadeIn
    if (args.fadeOut !== undefined) c.fadeOut = args.fadeOut
    if (args.transform) Object.assign(c.transform, args.transform)
    if (args.filters) Object.assign(c.filters, args.filters)
    if (args.animIn !== undefined) c.animIn = args.animIn ?? undefined
    if (args.animOut !== undefined) c.animOut = args.animOut ?? undefined
    if (args.animLoop !== undefined) c.animLoop = args.animLoop ?? undefined
    if (args.textContent !== undefined && c.text) c.text.content = args.textContent
    if (args.character && c.character) Object.assign(c.character, args.character)
    if (args.prop && c.prop) Object.assign(c.prop, args.prop)
    commit(project, path, 'update_clip', `Updated ${c.name} (${c.start.toFixed(1)}s)`, c.start + 0.1)
    return ok(c)
  }
)

server.tool(
  'split_or_delete_clip',
  'Split a clip at a timeline second or delete a clip from the timeline.',
  {
    clipId: z.string(),
    action: z.enum(['split', 'delete']),
    splitTime: z.number().describe('Timeline time in seconds (required when action="split")').optional(),
    filePath: z.string().optional()
  },
  async ({ clipId, action, splitTime, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const found = findClip(project, clipId)
    if (!found) return fail(`Clip not found: ${clipId}`)
    if (action === 'delete') {
      found.track.clips.splice(found.index, 1)
      commit(project, path)
      return ok({ deleted: clipId })
    }
    if (splitTime === undefined) return fail('splitTime is required for split')
    const right = splitClip(project, clipId, splitTime)
    if (!right) return fail('splitTime must fall strictly inside the clip duration')
    commit(project, path)
    return ok({ left: found.clip, right })
  }
)

// 5. Keyframing
server.tool(
  'set_keyframe',
  'Add or update a keyframe on a clip property (x, y, scale, scaleX, scaleY, rotation, opacity, blur, brightness, contrast, saturation, hue, volume). Time t is relative to clip start.',
  {
    clipId: z.string(),
    property: z.enum(ANIMATABLE_PROPS),
    time: z.number().min(0).describe('Seconds relative to clip start (0 = start of clip)'),
    value: z.number(),
    ease: z.enum(EASE_NAMES as [EaseName, ...EaseName[]]).default('easeInOut'),
    filePath: z.string().optional()
  },
  async ({ clipId, property, time, value, ease, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const found = findClip(project, clipId)
    if (!found) return fail(`Clip not found: ${clipId}`)
    setKeyframe(found.clip, property as AnimProp, time, value, ease)
    commit(project, path)
    return ok({ clipId, property, keyframes: found.clip.keyframes[property] })
  }
)

server.tool(
  'remove_keyframe',
  'Remove a keyframe at a local time from a clip property.',
  {
    clipId: z.string(),
    property: z.enum(ANIMATABLE_PROPS),
    time: z.number().min(0),
    filePath: z.string().optional()
  },
  async ({ clipId, property, time, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const found = findClip(project, clipId)
    if (!found) return fail(`Clip not found: ${clipId}`)
    removeKeyframe(found.clip, property as AnimProp, time)
    commit(project, path)
    return ok({ clipId, property, keyframes: found.clip.keyframes[property] ?? [] })
  }
)

// 6. Auto Subtitles / Bulk Captions (Bangla & English)
server.tool(
  'add_subtitles',
  'Add timed subtitle/caption segments (Bangla or English) onto a dedicated Subtitle track at the bottom of the frame.',
  {
    segments: z.array(z.object({
      start: z.number().min(0),
      end: z.number().positive(),
      text: z.string()
    })),
    lang: z.enum(['bn', 'en']).default('bn'),
    replaceExisting: z.boolean().default(true),
    filePath: z.string().optional()
  },
  async ({ segments, lang, replaceExisting, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    let subTrack = project.tracks.find((t) => t.name === 'Subtitles' && t.kind === 'video')
    if (!subTrack) {
      subTrack = createTrack('video', 'Subtitles')
      project.tracks.unshift(subTrack)
    } else if (replaceExisting) {
      subTrack.clips = subTrack.clips.filter((c) => c.role !== 'subtitle')
    }
    const presetId = lang === 'bn' ? 'bn-subtitle' : 'en-subtitle'
    for (const seg of segments) {
      if (seg.end <= seg.start) continue
      const c = createTextClip(project, seg.text, seg.start, presetId, {
        duration: +(seg.end - seg.start).toFixed(3),
        role: 'subtitle'
      })
      c.id = uid('sub')
      c.transform.y = Math.round(project.height * 0.86)
      subTrack.clips.push(c)
    }
    commit(project, path)
    return ok({ trackId: subTrack.id, count: segments.length })
  }
)

// 7. Auto Story Video Generator (Voiceover + Script -> Complete Bengali/English Reel)
server.tool(
  'generate_story_video_from_voice_and_script',
  'Automatically build a complete 2D cut-paper Bengali/English story reel (সিঁড়ি / নানু / মুনি style) from a voiceover audio file and script text: aligns voice pauses to karaoke word-by-word subtitles, switches environments & lighting moods, directs rigged male/female characters with eye blinks, expressions & voice lip-sync, adds top story badge & smooth fade-to-black outro.',
  {
    storyTitle: z.string().describe('Story title shown in top corner badge, e.g. সিঁড়ি'),
    authorName: z.string().default('ইশরাক আহমেদ'),
    badgeIcon: z.enum(['stairs', 'letter', 'paw', 'moon', 'book']).optional(),
    script: z.string().describe('Full Bengali or English story script text'),
    voicePath: z.string().describe('Path to voiceover audio file (.wav, .mp3, .m4a) on disk').optional(),
    bgmPath: z.string().describe('Optional BGM audio path (defaults to library/audio/bgm_suspense.mp3 if omitted)').optional(),
    bgmVolume: z.number().min(0).max(1).default(0.20),
    atmosphere: z.enum(['none', 'rain', 'fog', 'fireflies', 'dust', 'embers']).optional(),
    aspect: z.enum(['9:16', '16:9', '1:1']).default('9:16'),
    fps: z.number().int().min(24).max(60).default(60),
    primaryCharacterId: z.string().describe('e.g. char_faysal, char_turya, char_maya, char_rupa, char_nanu, or auto').default('auto'),
    secondaryCharacterId: z.string().default('auto'),
    defaultEnvId: z.string().describe('e.g. env_dhaka_stairwell, env_bengali_room, env_bengali_kitchen, env_post_office, env_midnight_desk, env_courtyard_trees, or auto').default('auto'),
    filePath: z.string().describe('Optional .chitro output path on disk (live-syncs if open in editor)').optional()
  },
  async (args) => {
    let voiceAsset: Asset | undefined
    let voicePeaks: number[] | undefined
    if (args.voicePath) {
      const absV = resolve(args.voicePath)
      if (!existsSync(absV)) return fail(`Voiceover file not found: ${absV}`)
      voiceAsset = assetFromFile(absV, 'imported')
      if (!voiceAsset) return fail(`Unsupported audio file: ${absV}`)
      voicePeaks = await audioPeaks(absV, 50)
    }

    let bgmAsset: Asset | undefined
    const syncBgm = join(WORKSPACE_SYNC, 'Background Music', 'bgm_suspense.mp3')
    const defaultBgm = existsSync(syncBgm) ? syncBgm : join(LIBRARY_ROOT, 'audio', 'bgm_suspense.mp3')
    const chosenBgm = args.bgmPath ? resolve(args.bgmPath) : (existsSync(defaultBgm) ? defaultBgm : undefined)
    if (chosenBgm && existsSync(chosenBgm)) {
      bgmAsset = assetFromFile(chosenBgm, 'audio')
    }

    // Collect SFX foley library (prefer live workspace SFX/ folder + bundled library/sfx/)
    const libItems = scanLibrary([LIBRARY_ROOT], EXTRA_SYNC_DIRS).filter((it) => it.category === 'sfx')
    const sfxAssets: Asset[] = []
    for (const sItem of libItems) {
      const sa = assetFromFile(sItem.path, 'sfx')
      if (sa) sfxAssets.push(sa)
    }

    activeProject = buildAutoStoryProject({
      storyTitle: args.storyTitle,
      authorName: args.authorName,
      badgeIcon: args.badgeIcon,
      script: args.script,
      aspect: args.aspect,
      fps: args.fps,
      voiceAsset,
      voicePeaks,
      bgmAsset,
      bgmVolume: args.bgmVolume,
      sfxAssets,
      atmosphere: args.atmosphere,
      primaryCharacterId: args.primaryCharacterId,
      secondaryCharacterId: args.secondaryCharacterId,
      defaultEnvId: args.defaultEnvId
    })

    if (args.filePath) activePath = resolve(args.filePath)
    commit(activeProject, activePath)

    return ok({
      message: 'Auto story project generated!',
      path: activePath,
      duration: projectDuration(activeProject),
      tracks: activeProject.tracks.map((t) => ({ name: t.name, clips: t.clips.length }))
    })
  }
)

server.tool(
  'add_character_clip',
  'Add a rigged 2D cut-paper character (24 diverse Bengali full-body rigs across all ages & roles) with articulated legs, sitting/walking/pedaling poses, held objects, blinking, expressions, and voice lip-sync.',
  {
    characterId: z.string().describe('Character rig ID from list_presets, e.g. char_faysal, char_turya, char_maya, char_rupa, char_nanu, char_dada, char_baba, char_child_girl, char_rickshaw_uncle, char_tea_seller, char_watchman, char_doctor, char_hijab_woman, char_shadow_stranger'),
    start: z.number().min(0).default(0),
    duration: z.number().positive().default(5),
    framing: z.enum(['cu', 'mcu', 'cowboy', 'full', 'ws']).default('mcu'),
    expression: z.enum(['neutral', 'happy', 'sad', 'fear', 'shock', 'angry', 'determined']).default('neutral'),
    gesture: z.enum(['talk', 'idle', 'walk', 'point', 'phone_ear', 'headphones', 'folded', 'reach', 'hands_face', 'hold_note', 'hold_wallet', 'hold_case', 'wipe_eyes']).default('talk'),
    pose: z.enum(['standing', 'walking', 'sitting_rickshaw', 'sitting_desk', 'sleeping', 'pedaling', 'shocked_freeze', 'offering_note']).default('standing'),
    heldItem: z.enum(['none', 'taka_note', 'wallet', 'glasses_case', 'bag', 'phone']).default('none'),
    talk: z.boolean().default(true),
    sweat: z.boolean().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    scale: z.number().positive().optional(),
    trackId: z.string().optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    let track = args.trackId
      ? project.tracks.find((t) => t.id === args.trackId)
      : project.tracks.find((t) => t.kind === 'video' && t.name.toLowerCase().includes('character') && !t.locked)
        ?? project.tracks.find((t) => t.kind === 'video' && !t.locked)
    if (!track) { track = createTrack('video', 'Characters'); project.tracks.unshift(track) }
    const clip = createCharacterClip(project, args.characterId, args.start, {
      duration: args.duration,
      framing: args.framing,
      character: {
        characterId: args.characterId,
        expression: args.expression as CharacterExpression,
        gesture: args.gesture as CharacterGesture,
        pose: args.pose as CharacterPose,
        heldItem: args.heldItem as CharacterHeldItem,
        talk: args.talk,
        sweat: args.sweat,
        eyeX: 0, eyeY: 0, headTilt: 0, armL: 0, armR: 0, mouthOpen: 0, flipX: false
      }
    })
    if (args.x !== undefined) clip.transform.x = args.x
    if (args.y !== undefined) clip.transform.y = args.y
    if (args.scale !== undefined) clip.transform.scale = args.scale
    track.clips.push(clip)
    commit(project, path, 'add_character_clip', `Added ${args.characterId} (${args.pose}, ${args.framing}) @ ${args.start}s`, args.start + 0.1)
    return ok({ trackId: track.id, clip })
  }
)

server.tool(
  'add_environment_clip',
  'Add a procedural Bengali storybook environment (14 indoor, street, village, tea stall, rainy alley, rooftop, river ghat & transit scenes) with mood lighting & parallax.',
  {
    envId: z.string().describe('Environment ID from list_presets, e.g. env_dhaka_stairwell, env_dhaka_street, env_village_road, env_tea_stall, env_rainy_alley, env_rooftop_sky, env_bus_train, env_river_ghat, env_hospital_corridor, env_bengali_room'),
    start: z.number().min(0).default(0),
    duration: z.number().positive().default(6),
    mood: z.enum(['warm', 'night', 'dawn', 'day']).default('warm'),
    layer: z.enum(['bg', 'fg', 'full']).default('bg'),
    blur: z.number().min(0).default(0),
    flicker: z.boolean().default(false),
    trackId: z.string().optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    let track = args.trackId
      ? project.tracks.find((t) => t.id === args.trackId)
      : project.tracks.find((t) => t.kind === 'video' && (t.name.toLowerCase().includes('background') || t.name.toLowerCase().includes('environment')) && !t.locked)
        ?? project.tracks.find((t) => t.kind === 'video' && !t.locked)
    if (!track) { track = createTrack('video', 'Environments'); project.tracks.push(track) }
    const clip = createEnvironmentClip(project, args.envId, args.start, {
      duration: args.duration,
      environment: { envId: args.envId, mood: args.mood, layer: args.layer, cameraPanX: 3, cameraZoom: 0.04, flicker: args.flicker },
      filters: { blur: args.blur, brightness: 1, contrast: 1, saturation: 1, hue: 0 }
    })
    track.clips.push(clip)
    commit(project, path)
    return ok({ trackId: track.id, clip })
  }
)

server.tool(
  'add_prop_clip',
  'Add any of the 36 animated 2D cut-paper Bengali storybook props & elements (e.g. prop_rickshaw, prop_cng_auto, prop_taka_notes, prop_taka_bundle, prop_bazar_bag, prop_blue_envelope, prop_tin_trunk_letters, prop_ruti_steel_plate, prop_tawa_stove, prop_tea_cup, prop_smartphone_rec, prop_dual_waveform, prop_footsteps_shoe, prop_hanging_bulb, prop_hurricane_lantern, prop_black_umbrella).',
  {
    propId: z.string().describe('Story prop ID from list_presets.storyProps'),
    start: z.number().min(0).default(0),
    duration: z.number().positive().default(5),
    label: z.string().describe('Optional bottom caption pill (e.g. পুরোনো স্টিলের প্লেট / ৪০ বছরের চিঠি)').optional(),
    customText: z.string().describe('Optional inner text/number (e.g. ৳১০০০, ১৫, REC 00:07)').optional(),
    animSpeed: z.number().min(0).max(4).default(1),
    flipX: z.boolean().default(false),
    x: z.number().optional(),
    y: z.number().optional(),
    scale: z.number().positive().optional(),
    animIn: z.string().optional(),
    animOut: z.string().optional(),
    trackId: z.string().optional(),
    filePath: z.string().optional()
  },
  async (args) => {
    const { project, path } = loadOrActive(args.filePath)
    let track = args.trackId
      ? project.tracks.find((t) => t.id === args.trackId)
      : project.tracks.find((t) => t.kind === 'video' && t.name.toLowerCase().includes('prop') && !t.locked)
    if (!track) {
      track = createTrack('video', 'Props')
      const charIdx = project.tracks.findIndex((t) => t.name.toLowerCase().includes('character'))
      if (charIdx >= 0) project.tracks.splice(charIdx, 0, track)
      else project.tracks.unshift(track)
    }
    const clip = createPropClip(project, args.propId, args.start, {
      duration: args.duration,
      animIn: args.animIn ? { presetId: args.animIn, duration: Math.min(0.4, args.duration * 0.3) } : { presetId: 'pop', duration: Math.min(0.35, args.duration * 0.25) },
      animOut: args.animOut ? { presetId: args.animOut, duration: Math.min(0.4, args.duration * 0.3) } : undefined,
      prop: {
        propId: args.propId,
        ...(args.label !== undefined ? { label: args.label } : {}),
        ...(args.customText !== undefined ? { customText: args.customText } : {}),
        animSpeed: args.animSpeed,
        flipX: args.flipX
      }
    })
    if (args.x !== undefined) clip.transform.x = args.x
    if (args.y !== undefined) clip.transform.y = args.y
    if (args.scale !== undefined) clip.transform.scale = args.scale
    track.clips.push(clip)
    commit(project, path)
    return ok({ trackId: track.id, clip })
  }
)

// 8. Hardware / FFmpeg Video Render
server.tool(
  'render_video',
  'Render the project to MP4/MOV/WebM/GIF using the headless WYSIWYG renderer and FFmpeg (supports NVIDIA NVENC: h264_nvenc, hevc_nvenc, av1_nvenc, and libx264/libx265/prores_ks/gif).',
  {
    outputPath: z.string().describe('Output video file path, e.g. renders/out.mp4'),
    encoder: z.enum(['h264_nvenc', 'hevc_nvenc', 'av1_nvenc', 'libx264', 'libx265', 'libsvtav1', 'prores_ks', 'libvpx-vp9', 'gif']).default('h264_nvenc'),
    quality: z.enum(['draft', 'balanced', 'high', 'max']).default('high'),
    filePath: z.string().optional()
  },
  async ({ outputPath, encoder, quality, filePath }) => {
    const { project, path } = loadOrActive(filePath)
    const tempProjPath = path ?? join(tmpdir(), `_mcp_${project.id}.chitro`)
    commit(project, tempProjPath)

    const electronBin = join(
      APP_ROOT,
      'node_modules',
      'electron',
      'dist',
      process.platform === 'win32' ? 'electron.exe' : 'electron'
    )
    const mainEntry = join(APP_ROOT, 'out', 'main', 'index.js')
    const isInstalled = existsSync(PACKAGED_EXE)

    if (!isInstalled && (!existsSync(electronBin) || !existsSync(mainEntry))) {
      return fail(`App must be built or installed first. Checked: ${PACKAGED_EXE} and ${mainEntry}`)
    }

    const absOut = resolve(outputPath)
    const logs: string[] = []
    const cmd = isInstalled ? PACKAGED_EXE : electronBin
    const cmdArgs = isInstalled
      ? ['--render', tempProjPath, '--out', absOut, '--encoder', encoder, '--quality', quality]
      : [mainEntry, '--render', tempProjPath, '--out', absOut, '--encoder', encoder, '--quality', quality]
    const cmdCwd = isInstalled ? dirname(PACKAGED_EXE) : APP_ROOT

    const code = await new Promise<number>((res) => {
      pushLiveState({ tool: 'render_video', detail: `রেন্ডার শুরু (${encoder}, ${quality})…`, render: `Rendering ${encoder}…`, sendProject: false })
      const child = spawn(cmd, cmdArgs, { cwd: cmdCwd, windowsHide: true })
      child.stdout.on('data', (d: Buffer) => {
        const line = d.toString().trim()
        if (line) {
          logs.push(line)
          if (line.includes('Frame ')) pushLiveState({ render: line, sendProject: false })
        }
      })
      child.stderr.on('data', (d: Buffer) => logs.push(d.toString().trim()))
      child.on('close', (c) => res(c ?? -1))
      child.on('error', (err) => { logs.push(String(err)); res(-1) })
    })

    if (code !== 0) {
      pushLiveState({ tool: 'render_video', detail: `Render failed (code ${code})`, render: 'Failed', sendProject: false })
      return fail(`Render failed (code ${code}):\n${logs.slice(-10).join('\n')}`)
    }
    pushLiveState({ tool: 'render_video', detail: `রেন্ডার সম্পন্ন: ${absOut}`, render: `Done: ${absOut}`, sendProject: false })
    return ok({ rendered: absOut, encoder, quality, logs: logs.filter(Boolean).slice(-6) })
  }
)

async function main() {
  startLiveMonitorServer()
  if (process.argv.includes('--monitor')) {
    const watchIdx = process.argv.indexOf('--watch')
    const wf = watchIdx >= 0 ? process.argv[watchIdx + 1] : undefined
    if (wf && existsSync(wf)) {
      loadOrActive(wf)
      pushLiveState({ tool: 'monitor', detail: `Watching ${wf}`, focus: 0, sendProject: true })
      watchFile(wf, { interval: 500 }, () => {
        try {
          loadOrActive(wf)
          pushLiveState({ tool: 'file_sync', detail: `লাইভ আপডেট: ${wf}`, sendProject: true })
        } catch { /* ignore */ }
      })
    }
    process.stdout.write(`Chitro MCP Live Monitor listening at http://127.0.0.1:${LIVE_PORT}\n`)
    await new Promise(() => {})
    return
  }
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((err) => {
  process.stderr.write(`Chitro MCP fatal error: ${String(err)}\n`)
  process.exit(1)
})
