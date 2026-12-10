import { CHARACTER_RIG_MAP } from './characters'
import { evalKeyframes } from './easing'
import { DEFAULT_PROP_DATA, STORY_PROP_MAP, type StoryPropData } from './props'
import { DEFAULT_TEXT, TEXT_PRESET_MAP } from './textPresets'
import {
  PROJECT_VERSION, type AnimProp, type Asset, type CharacterClipData, type Clip, type EaseName,
  type EnvironmentClipData, type Filters, type Keyframe, type Project, type ShapeStyle,
  type StoryChrome, type TextStyle, type Track, type TrackKind, type Transform
} from './types'

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

export const ASPECT_PRESETS = [
  { id: '9:16', label: 'Shorts / Reels 9:16 (1080×1920)', width: 1080, height: 1920 },
  { id: '16:9', label: 'YouTube 16:9 (1920×1080)', width: 1920, height: 1080 },
  { id: '1:1', label: 'Square 1:1 (1080×1080)', width: 1080, height: 1080 },
  { id: '4:5', label: 'Portrait 4:5 (1080×1350)', width: 1080, height: 1350 },
  { id: '4k', label: '4K UHD 16:9 (3840×2160)', width: 3840, height: 2160 },
  { id: '720p', label: 'HD 720p (1280×720)', width: 1280, height: 720 }
]

export function defaultChrome(): StoryChrome {
  return {
    cinematicOverlay: true,
    vignetteStrength: 0.36,
    grainStrength: 0.055,
    badgeEnabled: false,
    storyTitle: 'গল্পের নাম',
    authorName: 'ইশরাক আহমেদ',
    badgeIcon: 'stairs',
    atmosphere: 'none',
    letterbox: false,
    fadeOutBlack: 1.5
  }
}

export function createProject(opts: Partial<Pick<Project, 'name' | 'width' | 'height' | 'fps' | 'background' | 'chrome'>> = {}): Project {
  const now = new Date().toISOString()
  return {
    version: PROJECT_VERSION,
    id: uid('proj'),
    name: opts.name ?? 'Untitled',
    width: opts.width ?? 1080,
    height: opts.height ?? 1920,
    fps: opts.fps ?? 60,
    background: opts.background ?? '#141619',
    chrome: { ...defaultChrome(), ...(opts.chrome ?? {}) },
    assets: [],
    tracks: [
      createTrack('video', 'Subtitles'),
      createTrack('video', 'Props'),
      createTrack('video', 'Characters'),
      createTrack('video', 'Background'),
      createTrack('audio', 'Voiceover'),
      createTrack('audio', 'BGM & SFX')
    ],
    markers: [],
    createdAt: now,
    updatedAt: now
  }
}

export function createTrack(kind: TrackKind, name?: string): Track {
  return { id: uid('trk'), kind, name: name ?? (kind === 'video' ? 'Video' : 'Audio'), muted: false, hidden: false, locked: false, clips: [] }
}

export function defaultTransform(project: Pick<Project, 'width' | 'height'>): Transform {
  return { x: project.width / 2, y: project.height / 2, scale: 1, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1 }
}

export function defaultFilters(): Filters {
  return { blur: 0, brightness: 1, contrast: 1, saturation: 1, hue: 0 }
}

export function createClip(project: Pick<Project, 'width' | 'height'>, partial: Partial<Clip> & Pick<Clip, 'type'>): Clip {
  return {
    id: uid('clip'),
    name: partial.name ?? partial.type,
    start: 0,
    duration: 5,
    inPoint: 0,
    speed: 1,
    volume: 1,
    fadeIn: 0,
    fadeOut: 0,
    blend: 'normal',
    keyframes: {},
    ...partial,
    transform: { ...defaultTransform(project), ...(partial.transform ?? {}) },
    filters: { ...defaultFilters(), ...(partial.filters ?? {}) }
  }
}

/** Fit a media asset inside the frame. Returns uniform scale. */
export function fitScale(project: Pick<Project, 'width' | 'height'>, asset: Pick<Asset, 'width' | 'height'>, mode: 'contain' | 'cover' = 'contain') {
  if (!asset.width || !asset.height) return 1
  const sx = project.width / asset.width
  const sy = project.height / asset.height
  return mode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy)
}

export function createMediaClip(project: Project, asset: Asset, start: number, opts: Partial<Clip> = {}): Clip {
  const isImage = asset.type === 'image'
  const scale = asset.category === 'environments' ? fitScale(project, asset, 'cover')
    : asset.category === 'characters' || asset.category === 'elements' ? Math.min(1.6, fitScale(project, asset) * 0.65)
      : fitScale(project, asset)
  return createClip(project, {
    type: 'media',
    name: asset.name,
    assetId: asset.id,
    start,
    duration: isImage ? 5 : asset.duration ?? 5,
    ...opts,
    transform: { ...defaultTransform(project), scale, ...(opts.transform ?? {}) }
  })
}

export const DEFAULT_CHARACTER_DATA: CharacterClipData = {
  characterId: 'char_faysal',
  expression: 'neutral',
  gesture: 'talk',
  pose: 'standing',
  heldItem: 'none',
  talk: true,
  eyeX: 0,
  eyeY: 0,
  headTilt: 0,
  armL: 0,
  armR: 0,
  mouthOpen: 0,
  flipX: false
}

export function createCharacterClip(
  project: Pick<Project, 'width' | 'height'>,
  characterId: string,
  start: number,
  opts: Partial<Clip> & { character?: Partial<CharacterClipData>; framing?: 'cu' | 'mcu' | 'cowboy' | 'full' | 'ws' } = {}
): Clip {
  const rig = CHARACTER_RIG_MAP[characterId]
  const isPortrait = project.height >= project.width
  const framing = opts.framing ?? 'mcu'
  // Full/WS shows articulated legs & footwear head-to-toe grounded on floor/road
  const baseScale = framing === 'cu'
    ? (isPortrait ? 2.45 : 1.55)
    : framing === 'ws'
      ? (isPortrait ? 0.96 : 0.65)
      : framing === 'full'
        ? (isPortrait ? 1.12 : 0.74)
        : framing === 'cowboy'
          ? (isPortrait ? 1.52 : 0.98)
          : (isPortrait ? 2.05 : 1.25)
  const yPos = framing === 'cu'
    ? Math.round(project.height * 0.56)
    : (framing === 'full' || framing === 'ws')
      ? Math.round(project.height * 0.44)
      : framing === 'cowboy'
        ? Math.round(project.height * 0.50)
        : Math.round(project.height * 0.58)

  return createClip(project, {
    type: 'character',
    name: rig ? rig.nameBn : characterId,
    start,
    duration: opts.duration ?? 5,
    ...opts,
    character: { ...DEFAULT_CHARACTER_DATA, characterId, ...(opts.character ?? {}) },
    transform: {
      ...defaultTransform(project),
      x: Math.round(project.width * 0.5),
      y: yPos,
      scale: baseScale,
      ...(opts.transform ?? {})
    }
  })
}

export const DEFAULT_ENVIRONMENT_DATA: EnvironmentClipData = {
  envId: 'env_dhaka_stairwell',
  layer: 'bg',
  mood: 'warm',
  cameraPanX: 0,
  cameraZoom: 0.04,
  flicker: false
}

export function createEnvironmentClip(
  project: Pick<Project, 'width' | 'height'>,
  envId: string,
  start: number,
  opts: Partial<Clip> & { environment?: Partial<EnvironmentClipData> } = {}
): Clip {
  return createClip(project, {
    type: 'environment',
    name: envId.replace(/^env_/, ''),
    start,
    duration: opts.duration ?? 6,
    ...opts,
    environment: { ...DEFAULT_ENVIRONMENT_DATA, envId, ...(opts.environment ?? {}) },
    transform: { ...defaultTransform(project), ...(opts.transform ?? {}) }
  })
}

export function createPropClip(
  project: Pick<Project, 'width' | 'height'>,
  propId: string,
  start: number,
  opts: Omit<Partial<Clip>, 'prop'> & { prop?: Partial<StoryPropData> } = {}
): Clip {
  const def = STORY_PROP_MAP[propId]
  const isPortrait = project.height >= project.width
  const baseScale = isPortrait ? 1.12 : 0.92
  return createClip(project, {
    type: 'prop',
    name: def ? def.nameBn : propId,
    start,
    duration: opts.duration ?? 5,
    ...opts,
    prop: {
      ...DEFAULT_PROP_DATA,
      propId,
      label: def?.defaultLabel ?? '',
      customText: def?.defaultCustomText ?? '',
      ...(opts.prop ?? {})
    },
    transform: {
      ...defaultTransform(project),
      x: Math.round(project.width * 0.5),
      y: Math.round(project.height * 0.56),
      scale: baseScale,
      ...(opts.transform ?? {})
    }
  })
}

export function createTextClip(project: Project, content: string, start: number, presetId?: string, opts: Partial<Clip> = {}): Clip {
  const preset = presetId ? TEXT_PRESET_MAP[presetId] : undefined
  const text: TextStyle = { ...DEFAULT_TEXT, ...(preset?.style ?? {}), content, ...(opts.text ?? {}) }
  return createClip(project, {
    type: 'text',
    name: content.slice(0, 24) || 'Text',
    start,
    duration: 4,
    animIn: preset?.animIn,
    animOut: preset?.animOut,
    animLoop: preset?.animLoop,
    ...opts,
    text
  })
}

export const DEFAULT_SHAPE: ShapeStyle = { kind: 'rect', width: 400, height: 240, fill: '#ffffff', strokeColor: '#000000', strokeWidth: 0, radius: 0 }

export function createShapeClip(project: Project, shape: Partial<ShapeStyle>, start: number, opts: Partial<Clip> = {}): Clip {
  return createClip(project, { type: 'shape', name: shape.kind ?? 'Shape', start, duration: 5, ...opts, shape: { ...DEFAULT_SHAPE, ...shape } })
}

export function projectDuration(p: Project): number {
  let d = 0
  for (const t of p.tracks) for (const c of t.clips) d = Math.max(d, c.start + c.duration)
  return d
}

export function findClip(p: Project, clipId: string): { track: Track; clip: Clip; index: number } | undefined {
  for (const track of p.tracks) {
    const index = track.clips.findIndex((c) => c.id === clipId)
    if (index >= 0) return { track, clip: track.clips[index], index }
  }
  return undefined
}

export function getAsset(p: Project, id?: string): Asset | undefined {
  return id ? p.assets.find((a) => a.id === id) : undefined
}

// ---------------- keyframes ----------------

const TRANSFORM_PROPS: AnimProp[] = ['x', 'y', 'scale', 'scaleX', 'scaleY', 'rotation', 'opacity']
const FILTER_PROPS: AnimProp[] = ['blur', 'brightness', 'contrast', 'saturation', 'hue']
const CHAR_PROPS: AnimProp[] = ['headTilt', 'armL', 'armR', 'eyeX', 'eyeY', 'mouthOpen']

export function getBaseValue(clip: Clip, prop: AnimProp): number {
  if (TRANSFORM_PROPS.includes(prop)) return (clip.transform as unknown as Record<string, number>)[prop]
  if (FILTER_PROPS.includes(prop)) return (clip.filters as unknown as Record<string, number>)[prop]
  if (CHAR_PROPS.includes(prop) && clip.character) return (clip.character as unknown as Record<string, number>)[prop] ?? 0
  if (prop === 'volume') return clip.volume
  return 0
}

export function setBaseValue(clip: Clip, prop: AnimProp, v: number) {
  if (TRANSFORM_PROPS.includes(prop)) (clip.transform as unknown as Record<string, number>)[prop] = v
  else if (FILTER_PROPS.includes(prop)) (clip.filters as unknown as Record<string, number>)[prop] = v
  else if (CHAR_PROPS.includes(prop) && clip.character) (clip.character as unknown as Record<string, number>)[prop] = v
  else if (prop === 'volume') clip.volume = v
}

/** Value of property at local clip time, considering keyframes. */
export function getPropValue(clip: Clip, prop: AnimProp, lt: number): number {
  const v = evalKeyframes(clip.keyframes[prop], lt)
  return v ?? getBaseValue(clip, prop)
}

export function setKeyframe(clip: Clip, prop: AnimProp, t: number, v: number, easeName: EaseName = 'easeInOut') {
  const list = (clip.keyframes[prop] ??= [])
  const tt = Math.max(0, Math.round(t * 1000) / 1000)
  const existing = list.find((k) => Math.abs(k.t - tt) < 1e-3)
  if (existing) {
    existing.v = v
    existing.ease = easeName ?? existing.ease
  } else {
    list.push({ t: tt, v, ease: easeName })
    list.sort((a, b) => a.t - b.t)
  }
}

export function removeKeyframe(clip: Clip, prop: AnimProp, t: number) {
  const list = clip.keyframes[prop]
  if (!list) return
  const i = list.findIndex((k) => Math.abs(k.t - t) < 1e-3)
  if (i >= 0) list.splice(i, 1)
  if (list.length === 0) delete clip.keyframes[prop]
}

/** Write a value: updates keyframe at time if prop is animated, otherwise sets base value. */
export function writeProp(clip: Clip, prop: AnimProp, lt: number, v: number) {
  if (clip.keyframes[prop]?.length) setKeyframe(clip, prop, lt, v)
  else setBaseValue(clip, prop, v)
}

export function allKeyframeTimes(clip: Clip): number[] {
  const s = new Set<number>()
  for (const list of Object.values(clip.keyframes)) for (const k of list as Keyframe[]) s.add(k.t)
  return [...s].sort((a, b) => a - b)
}

// ---------------- editing ops ----------------

export function splitClip(p: Project, clipId: string, t: number): Clip | undefined {
  const f = findClip(p, clipId)
  if (!f) return
  const { clip, track, index } = f
  const lt = t - clip.start
  if (lt <= 0.01 || lt >= clip.duration - 0.01) return
  const right: Clip = JSON.parse(JSON.stringify(clip))
  right.id = uid('clip')
  right.start = t
  right.duration = clip.duration - lt
  right.inPoint = clip.inPoint + lt * clip.speed
  right.animIn = undefined
  right.fadeIn = 0
  for (const [prop, list] of Object.entries(right.keyframes)) {
    const left = clip.keyframes[prop as AnimProp]!
    const valAtCut = evalKeyframes(left, lt)!
    const shifted = (list as Keyframe[]).filter((k) => k.t > lt).map((k) => ({ ...k, t: k.t - lt }))
    right.keyframes[prop as AnimProp] = [{ t: 0, v: valAtCut, ease: 'easeInOut' }, ...shifted]
    clip.keyframes[prop as AnimProp] = [...left.filter((k) => k.t < lt), { t: lt, v: valAtCut, ease: 'easeInOut' }]
  }
  clip.duration = lt
  clip.animOut = undefined
  clip.fadeOut = 0
  track.clips.splice(index + 1, 0, right)
  return right
}

/** Fill missing fields so hand-written or AI-generated projects load safely. */
export function normalizeProject(raw: Partial<Project>): Project {
  const base = createProject({ name: raw.name, width: raw.width, height: raw.height, fps: raw.fps, background: raw.background })
  const p: Project = {
    ...base,
    ...raw,
    chrome: { ...defaultChrome(), ...(raw.chrome ?? {}) },
    tracks: [],
    assets: raw.assets ?? [],
    markers: raw.markers ?? []
  } as Project
  p.tracks = (raw.tracks ?? base.tracks).map((t) => ({
    ...createTrack(t.kind ?? 'video', t.name),
    ...t,
    clips: (t.clips ?? []).map((c) => {
      const clip = createClip(p, c as Clip)
      if (clip.type === 'text') clip.text = { ...DEFAULT_TEXT, ...(c.text ?? {}) }
      if (clip.type === 'shape') clip.shape = { ...DEFAULT_SHAPE, ...(c.shape ?? {}) }
      if (clip.type === 'character') clip.character = { ...DEFAULT_CHARACTER_DATA, ...(c.character ?? {}) }
      if (clip.type === 'environment') clip.environment = { ...DEFAULT_ENVIRONMENT_DATA, ...(c.environment ?? {}) }
      if (clip.type === 'prop') clip.prop = { ...DEFAULT_PROP_DATA, ...(c.prop ?? {}) }
      return clip
    })
  }))
  return p
}

export function touch(p: Project) {
  p.updatedAt = new Date().toISOString()
}
