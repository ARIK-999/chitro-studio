// Chitro Studio core data model. Shared by the editor UI, the exporter and the MCP server.
// All times are in seconds. Clip keyframe times are relative to the clip start.

export const PROJECT_VERSION = 2

import type { StoryPropData } from './props'

export type AssetType = 'video' | 'image' | 'audio'
export type LibraryCategory = 'characters' | 'environments' | 'sfx' | 'audio' | 'elements' | 'imported'

export interface Asset {
  id: string
  type: AssetType
  name: string
  /** Absolute file path on disk */
  path: string
  duration?: number
  width?: number
  height?: number
  hasAudio?: boolean
  category?: LibraryCategory
}

export type TrackKind = 'video' | 'audio'

export interface Track {
  id: string
  kind: TrackKind
  name: string
  muted: boolean
  hidden: boolean
  locked: boolean
  clips: Clip[]
}

export type ClipType = 'media' | 'text' | 'shape' | 'character' | 'environment' | 'prop'

/** Animatable numeric properties */
export const ANIMATABLE_PROPS = [
  'x', 'y', 'scale', 'scaleX', 'scaleY', 'rotation', 'opacity',
  'blur', 'brightness', 'contrast', 'saturation', 'hue', 'volume',
  'headTilt', 'armL', 'armR', 'eyeX', 'eyeY', 'mouthOpen'
] as const
export type AnimProp = typeof ANIMATABLE_PROPS[number]

export type EaseName =
  | 'linear' | 'hold'
  | 'easeIn' | 'easeOut' | 'easeInOut'
  | 'easeInCubic' | 'easeOutCubic' | 'easeInOutCubic'
  | 'easeInBack' | 'easeOutBack' | 'easeInOutBack'
  | 'easeOutElastic' | 'easeOutBounce'

export interface Keyframe {
  /** time relative to clip start (seconds) */
  t: number
  v: number
  /** easing applied from this keyframe to the next one */
  ease: EaseName
}

export interface Transform {
  /** center position in project pixels */
  x: number
  y: number
  scale: number
  scaleX: number
  scaleY: number
  /** degrees */
  rotation: number
  /** 0..1 */
  opacity: number
}

export interface Filters {
  /** px */
  blur: number
  /** 1 = neutral */
  brightness: number
  contrast: number
  saturation: number
  /** degrees */
  hue: number
}

export interface AnimRef {
  presetId: string
  duration: number
}

export interface TextStyle {
  content: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  italic: boolean
  color: string
  /** Highlight color for active/accent words in karaoke subtitles */
  highlightColor?: string
  /** Dimmed color for unspoken words in karaoke subtitles */
  dimColor?: string
  /** Enable word-by-word karaoke highlight synced to clip progress */
  karaoke?: boolean
  align: 'left' | 'center' | 'right'
  lineHeight: number
  letterSpacing: number
  strokeColor: string
  strokeWidth: number
  shadowColor: string
  shadowBlur: number
  shadowX: number
  shadowY: number
  /** background box behind text, '' = none */
  boxColor: string
  boxPadding: number
  boxRadius: number
  uppercase: boolean
  /** max line width in px, 0 = no wrapping */
  maxWidth: number
}

export interface ShapeStyle {
  kind: 'rect' | 'ellipse' | 'line'
  width: number
  height: number
  fill: string
  strokeColor: string
  strokeWidth: number
  radius: number
}

export type CharacterExpression = 'neutral' | 'happy' | 'sad' | 'fear' | 'shock' | 'angry' | 'determined'
export type CharacterGesture =
  | 'idle' | 'talk' | 'point' | 'phone_ear' | 'headphones' | 'folded' | 'reach' | 'walk'
  | 'hands_face' | 'hold_note' | 'hold_wallet' | 'hold_case' | 'wipe_eyes'
export type CharacterPose =
  | 'standing' | 'walking' | 'sitting_rickshaw' | 'sitting_desk'
  | 'sleeping' | 'pedaling' | 'shocked_freeze' | 'offering_note'
export type CharacterHeldItem = 'none' | 'taka_note' | 'wallet' | 'glasses_case' | 'bag' | 'phone'

export interface CharacterClipData {
  characterId: string
  expression: CharacterExpression
  gesture: CharacterGesture
  /** Full-body anatomical pose (legs, hips, knees, spine tilt) */
  pose?: CharacterPose
  /** Optional prop held directly inside the character's hand/shoulder */
  heldItem?: CharacterHeldItem
  /** Automatic lip-sync driven by voice track envelope or clip speech toggle */
  talk: boolean
  /** Gaze offset -1..1 */
  eyeX: number
  eyeY: number
  /** Extra joint angles (degrees) */
  headTilt: number
  armL: number
  armR: number
  mouthOpen: number
  flipX: boolean
  /** Show sweat drop for tense/horror scenes */
  sweat?: boolean
  /** Optional glasses override */
  glasses?: boolean
}

export interface EnvironmentClipData {
  envId: string
  /** 'bg' | 'fg' | 'full' so foreground railings can sit in front of characters */
  layer: 'full' | 'bg' | 'fg'
  /** Lighting mood variant */
  mood: 'warm' | 'night' | 'dawn' | 'day'
  /** Subtle parallax drift speed */
  cameraPanX: number
  cameraZoom: number
  flicker?: boolean
}

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'add'

export interface Clip {
  id: string
  type: ClipType
  name: string
  /** timeline start (s) */
  start: number
  /** timeline duration (s) */
  duration: number
  /** source in-point for media (s) */
  inPoint: number
  speed: number
  volume: number
  fadeIn: number
  fadeOut: number
  assetId?: string
  /** how media fits the frame when first added */
  fit?: 'contain' | 'cover' | 'none'
  transform: Transform
  filters: Filters
  blend: BlendMode
  keyframes: Partial<Record<AnimProp, Keyframe[]>>
  animIn?: AnimRef
  animOut?: AnimRef
  animLoop?: AnimRef
  text?: TextStyle
  shape?: ShapeStyle
  character?: CharacterClipData
  environment?: EnvironmentClipData
  prop?: StoryPropData
  /** marks clips generated by the subtitle or badge system */
  role?: 'subtitle' | 'badge' | 'voiceover'
}

export interface Marker {
  id: string
  t: number
  label: string
  color: string
}

export interface StoryChrome {
  /** Enable cinematic vignette + subtle cut-paper grain overlay */
  cinematicOverlay: boolean
  vignetteStrength: number
  grainStrength: number
  /** Top-left story badge (like সিঁড়ি / নানু / মুনি — ইশরাক আহমেদ) */
  badgeEnabled: boolean
  storyTitle: string
  authorName: string
  badgeIcon: 'stairs' | 'letter' | 'paw' | 'lamp' | 'book' | 'moon'
  /** Procedural atmospheric particle weather layer */
  atmosphere?: 'none' | 'rain' | 'fog' | 'fireflies' | 'dust' | 'embers'
  /** Built-in Director Skill Color Grade pass */
  colorGrade?: 'none' | 'moody-night' | 'warm-memory' | 'horror-noir' | 'dhaka-monsoon'
  /** Optional cinema 2.39:1 letterbox bars */
  letterbox?: boolean
  /** Smooth fade-to-black outro duration at end of project (0 = disabled) */
  fadeOutBlack: number
}

export interface Project {
  version: number
  id: string
  name: string
  width: number
  height: number
  fps: number
  background: string
  chrome?: StoryChrome
  /** Cached 50Hz RMS envelope of active voiceover for real-time lip-sync */
  voiceEnvelope?: number[]
  assets: Asset[]
  tracks: Track[]
  markers: Marker[]
  createdAt: string
  updatedAt: string
}

export interface ExportSettings {
  output: string
  encoder: string
  /** quality preset: draft | balanced | high | max */
  quality: 'draft' | 'balanced' | 'high' | 'max'
  width?: number
  height?: number
  fps?: number
  start?: number
  end?: number
  audioBitrate?: string
}
