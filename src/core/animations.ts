import { ease } from './easing'
import type { EaseName } from './types'

/** Additive/multiplicative modifications produced by animation presets. */
export interface AnimDelta {
  dx: number
  dy: number
  scale: number
  scaleX: number
  scaleY: number
  rotation: number
  opacity: number
  blur: number
  brightness: number
  /** 0..1 portion of text graphemes visible (typewriter) */
  reveal: number
  /** reveal by words instead of graphemes */
  revealWords: boolean
  /** wipe mask: visible portion 0..1 from direction */
  wipe?: { dir: 'left' | 'right' | 'up' | 'down'; amount: number }
}

export interface AnimContext {
  /** frame size */
  W: number
  H: number
  /** element size (unscaled) */
  w: number
  h: number
}

export type AnimCategory = 'transition' | 'loop'

export interface AnimPreset {
  id: string
  name: string
  nameBn: string
  category: AnimCategory
  /** for transitions: suggested duration; for loops: period in seconds */
  duration: number
  ease: EaseName
  /**
   * transition: k = 0 fully visible/rest, k = 1 fully hidden (start of IN / end of OUT)
   * loop: k = phase time in seconds since the clip started
   */
  fn: (k: number, c: AnimContext) => Partial<AnimDelta>
}

export function identityDelta(): AnimDelta {
  return { dx: 0, dy: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, blur: 0, brightness: 1, reveal: 1, revealWords: false }
}

const TAU = Math.PI * 2
const T = (id: string, name: string, nameBn: string, duration: number, e: EaseName, fn: AnimPreset['fn']): AnimPreset =>
  ({ id, name, nameBn, category: 'transition', duration, ease: e, fn })
const L = (id: string, name: string, nameBn: string, period: number, fn: AnimPreset['fn']): AnimPreset =>
  ({ id, name, nameBn, category: 'loop', duration: period, ease: 'linear', fn })

/** Pseudo-random deterministic noise for glitch/shake (stable across renders). */
function noise(x: number) {
  const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453
  return (s - Math.floor(s)) * 2 - 1
}

export const ANIMATION_PRESETS: AnimPreset[] = [
  // ---------- transitions (usable as IN and OUT) ----------
  T('anticipate-pop', 'Anticipate Pop', 'অ্যান্টিসিপেশন পপ', 0.55, 'easeOutBack', (k) => {
    const dip = k > 0.72 ? (1 - k) * 0.6 : 0
    return { scale: Math.max(0.05, 1 - k * 1.05 - dip), scaleX: 1 + k * 0.28, scaleY: 1 - k * 0.22, opacity: Math.min(1, (1 - k) * 3.2) }
  }),
  T('dramatic-punch', 'Dramatic Punch', 'ড্রামাটিক পাঞ্চ', 0.45, 'easeOutCubic', (k) => ({ scale: 1 + k * 0.24, brightness: 1 + k * 0.35, opacity: 1 - k * 0.25 })),
  T('whip-left', 'Whip Pan Left', 'হুইপ বামে', 0.42, 'easeOutCubic', (k, c) => ({ dx: -k * c.W * 0.65, blur: k * 16, opacity: 1 - k * 0.7 })),
  T('whip-right', 'Whip Pan Right', 'হুইপ ডানে', 0.42, 'easeOutCubic', (k, c) => ({ dx: k * c.W * 0.65, blur: k * 16, opacity: 1 - k * 0.7 })),
  T('fade', 'Fade', 'ফেড', 0.5, 'easeInOut', (k) => ({ opacity: 1 - k })),
  T('slide-left', 'Slide Left', 'বামে স্লাইড', 0.6, 'easeOutCubic', (k, c) => ({ dx: -k * c.W * 0.25, opacity: 1 - k })),
  T('slide-right', 'Slide Right', 'ডানে স্লাইড', 0.6, 'easeOutCubic', (k, c) => ({ dx: k * c.W * 0.25, opacity: 1 - k })),
  T('slide-up', 'Slide Up', 'উপরে স্লাইড', 0.6, 'easeOutCubic', (k, c) => ({ dy: k * c.H * 0.25, opacity: 1 - k })),
  T('slide-down', 'Slide Down', 'নিচে স্লাইড', 0.6, 'easeOutCubic', (k, c) => ({ dy: -k * c.H * 0.25, opacity: 1 - k })),
  T('fly-left', 'Fly Left', 'বাম থেকে উড়ে', 0.7, 'easeOutCubic', (k, c) => ({ dx: -k * (c.W + c.w) })),
  T('fly-right', 'Fly Right', 'ডান থেকে উড়ে', 0.7, 'easeOutCubic', (k, c) => ({ dx: k * (c.W + c.w) })),
  T('fly-up', 'Fly Up', 'নিচ থেকে উড়ে', 0.7, 'easeOutCubic', (k, c) => ({ dy: k * (c.H + c.h) })),
  T('fly-down', 'Fly Down', 'উপর থেকে উড়ে', 0.7, 'easeOutCubic', (k, c) => ({ dy: -k * (c.H + c.h) })),
  T('rise', 'Rise', 'উঠে আসা', 0.5, 'easeOutCubic', (k) => ({ dy: k * 60, opacity: 1 - k })),
  T('sink', 'Sink', 'নেমে আসা', 0.5, 'easeOutCubic', (k) => ({ dy: -k * 60, opacity: 1 - k })),
  T('zoom-in', 'Zoom In', 'জুম ইন', 0.5, 'easeOutCubic', (k) => ({ scale: 1 - k, opacity: 1 - k })),
  T('zoom-out', 'Zoom Out', 'জুম আউট', 0.5, 'easeOutCubic', (k) => ({ scale: 1 + k * 0.8, opacity: 1 - k })),
  T('pop', 'Pop', 'পপ', 0.45, 'easeOutBack', (k) => ({ scale: Math.max(0, 1 - k), opacity: Math.min(1, (1 - k) * 3) })),
  T('elastic', 'Elastic', 'ইলাস্টিক', 0.9, 'easeOutElastic', (k) => ({ scale: Math.max(0, 1 - k) })),
  T('bounce', 'Bounce', 'বাউন্স', 0.9, 'easeOutBounce', (k, c) => ({ dy: -k * c.H * 0.5 })),
  T('spin', 'Spin', 'ঘূর্ণি', 0.6, 'easeOutCubic', (k) => ({ rotation: -k * 180, scale: 1 - k, opacity: 1 - k })),
  T('roll', 'Roll', 'রোল', 0.7, 'easeOutCubic', (k, c) => ({ dx: -k * c.W * 0.4, rotation: -k * 360, opacity: 1 - k })),
  T('flip-x', 'Flip Horizontal', 'আনুভূমিক ফ্লিপ', 0.5, 'easeOutCubic', (k) => ({ scaleX: Math.cos((k * Math.PI) / 2) })),
  T('flip-y', 'Flip Vertical', 'উল্লম্ব ফ্লিপ', 0.5, 'easeOutCubic', (k) => ({ scaleY: Math.cos((k * Math.PI) / 2) })),
  T('swing', 'Swing', 'দোলা', 0.8, 'easeOutElastic', (k) => ({ rotation: -k * 35, opacity: 1 - k * 0.5 })),
  T('stretch', 'Stretch', 'স্ট্রেচ', 0.5, 'easeOutBack', (k) => ({ scaleX: 1 + k * 1.5, scaleY: 1 - k * 0.9, opacity: 1 - k })),
  T('squeeze', 'Squeeze', 'স্কুইজ', 0.5, 'easeOutBack', (k) => ({ scaleX: 1 - k * 0.9, scaleY: 1 + k * 1.2, opacity: 1 - k })),
  T('blur', 'Blur', 'ব্লার', 0.6, 'easeOut', (k) => ({ blur: k * 30, opacity: 1 - k })),
  T('zoom-blur', 'Zoom Blur', 'জুম ব্লার', 0.6, 'easeOutCubic', (k) => ({ blur: k * 25, scale: 1 + k * 0.5, opacity: 1 - k })),
  T('flash', 'Flash', 'ফ্ল্যাশ', 0.4, 'easeOut', (k) => ({ brightness: 1 + k * 3, opacity: 1 - k * 0.6 })),
  T('wipe-left', 'Wipe Left', 'ওয়াইপ বামে', 0.6, 'easeInOutCubic', (k) => ({ wipe: { dir: 'left', amount: 1 - k } })),
  T('wipe-right', 'Wipe Right', 'ওয়াইপ ডানে', 0.6, 'easeInOutCubic', (k) => ({ wipe: { dir: 'right', amount: 1 - k } })),
  T('wipe-up', 'Wipe Up', 'ওয়াইপ উপরে', 0.6, 'easeInOutCubic', (k) => ({ wipe: { dir: 'up', amount: 1 - k } })),
  T('wipe-down', 'Wipe Down', 'ওয়াইপ নিচে', 0.6, 'easeInOutCubic', (k) => ({ wipe: { dir: 'down', amount: 1 - k } })),
  T('typewriter', 'Typewriter', 'টাইপরাইটার', 1.2, 'linear', (k) => ({ reveal: 1 - k })),
  T('word-by-word', 'Word by Word', 'শব্দে শব্দে', 1.2, 'linear', (k) => ({ reveal: 1 - k, revealWords: true })),
  T('glitch', 'Glitch', 'গ্লিচ', 0.5, 'linear', (k) => {
    const step = Math.floor(k * 12)
    return k <= 0 ? {} : { dx: noise(step) * 40 * k, dy: noise(step + 7) * 12 * k, opacity: noise(step + 3) > -0.3 ? 1 - k * 0.3 : 0.2 }
  }),
  // ---------- loops ----------
  L('pulse', 'Pulse', 'পালস', 1.2, (t, _c) => ({ scale: 1 + 0.06 * Math.sin((t / 1.2) * TAU) })),
  L('breathe', 'Breathe', 'শ্বাস', 3, (t) => ({ scale: 1 + 0.03 * Math.sin((t / 3) * TAU), opacity: 0.9 + 0.1 * Math.sin((t / 3) * TAU) })),
  L('float', 'Float', 'ভাসা', 2.5, (t) => ({ dy: 12 * Math.sin((t / 2.5) * TAU) })),
  L('bob', 'Bob', 'ওঠানামা', 0.8, (t) => ({ dy: -Math.abs(18 * Math.sin((t / 0.8) * Math.PI)) })),
  L('sway', 'Sway', 'হেলা দোলা', 2, (t) => ({ rotation: 5 * Math.sin((t / 2) * TAU) })),
  L('wiggle', 'Wiggle', 'উইগল', 0.4, (t) => ({ rotation: 4 * Math.sin((t / 0.4) * TAU) })),
  L('shake', 'Shake', 'কাঁপুনি', 0.1, (t) => ({ dx: noise(Math.floor(t * 30)) * 8, dy: noise(Math.floor(t * 30) + 11) * 8 })),
  L('heartbeat', 'Heartbeat', 'হার্টবিট', 1, (t) => {
    const p = (t % 1)
    const s = p < 0.15 ? Math.sin((p / 0.15) * Math.PI) : p > 0.25 && p < 0.4 ? Math.sin(((p - 0.25) / 0.15) * Math.PI) * 0.7 : 0
    return { scale: 1 + 0.1 * s }
  }),
  L('spin-loop', 'Spin Loop', 'অবিরাম ঘোরা', 4, (t) => ({ rotation: ((t / 4) % 1) * 360 })),
  L('blink', 'Blink', 'ব্লিংক', 1, (t) => ({ opacity: (t % 1) < 0.5 ? 1 : 0 })),
  L('flicker', 'Flicker', 'ফ্লিকার', 0.15, (t) => ({ opacity: 0.75 + 0.25 * noise(Math.floor(t * 20)) })),
  L('jelly', 'Jelly', 'জেলি', 1, (t) => {
    const s = Math.sin((t / 1) * TAU)
    return { scaleX: 1 + 0.06 * s, scaleY: 1 - 0.06 * s }
  }),
  L('tada', 'Tada', 'টাডা', 1.5, (t) => {
    const p = (t % 1.5) / 1.5
    if (p > 0.6) return {}
    const q = p / 0.6
    return { scale: 1 + 0.08 * Math.sin(q * Math.PI), rotation: 6 * Math.sin(q * Math.PI * 6) * Math.sin(q * Math.PI) }
  }),
  L('orbit', 'Orbit', 'কক্ষপথ', 3, (t) => ({ dx: 20 * Math.cos((t / 3) * TAU), dy: 20 * Math.sin((t / 3) * TAU) })),
  L('ken-burns', 'Ken Burns', 'কেন বার্নস', 10, (t) => ({ scale: 1 + 0.15 * Math.min(1, t / 10), dx: -30 * Math.min(1, t / 10) })),
  L('handheld-tension', 'Handheld Cam', 'হ্যান্ডহেল্ড ক্যামেরা', 4, (t) => ({
    dx: Math.sin(t * 1.7) * 7 + Math.cos(t * 3.1) * 3,
    dy: Math.cos(t * 2.1) * 6 + Math.sin(t * 2.7) * 2.5,
    rotation: Math.sin(t * 1.3) * 0.75
  })),
  L('tremble-fear', 'Fear Shiver', 'ভয়ে কাঁপুনি', 0.2, (t) => ({
    dx: noise(Math.floor(t * 24)) * 3.2,
    dy: noise(Math.floor(t * 24) + 5) * 2.4
  })),
  L('nod-talk', 'Talk Nod', 'কথার ছন্দে মাথা নাড়া', 1.4, (t) => ({
    dy: Math.sin((t / 1.4) * TAU) * 5,
    rotation: Math.sin((t / 1.4) * TAU) * 1.6
  }))
]

export const PRESET_MAP: Record<string, AnimPreset> = Object.fromEntries(ANIMATION_PRESETS.map((p) => [p.id, p]))

function merge(d: AnimDelta, p: Partial<AnimDelta>) {
  if (p.dx) d.dx += p.dx
  if (p.dy) d.dy += p.dy
  if (p.scale !== undefined) d.scale *= p.scale
  if (p.scaleX !== undefined) d.scaleX *= p.scaleX
  if (p.scaleY !== undefined) d.scaleY *= p.scaleY
  if (p.rotation) d.rotation += p.rotation
  if (p.opacity !== undefined) d.opacity *= Math.max(0, Math.min(1, p.opacity))
  if (p.blur) d.blur += p.blur
  if (p.brightness !== undefined) d.brightness *= p.brightness
  if (p.reveal !== undefined) d.reveal = Math.min(d.reveal, p.reveal)
  if (p.revealWords) d.revealWords = true
  if (p.wipe) d.wipe = p.wipe
}

/** Compute combined animation delta for a clip at local time lt (seconds since clip start). */
export function computeAnimDelta(
  clip: { duration: number; animIn?: { presetId: string; duration: number }; animOut?: { presetId: string; duration: number }; animLoop?: { presetId: string; duration: number } },
  lt: number,
  c: AnimContext
): AnimDelta {
  const d = identityDelta()
  if (clip.animLoop) {
    const p = PRESET_MAP[clip.animLoop.presetId]
    if (p) {
      // allow custom period through duration (speed). Scale time so the preset's period equals chosen duration.
      const speed = clip.animLoop.duration > 0 ? p.duration / clip.animLoop.duration : 1
      merge(d, p.fn(lt * speed, c))
    }
  }
  if (clip.animIn) {
    const p = PRESET_MAP[clip.animIn.presetId]
    const dur = Math.max(0.01, clip.animIn.duration)
    if (p && p.category === 'transition' && lt < dur) {
      merge(d, p.fn(1 - ease(p.ease, lt / dur), c))
    }
  }
  if (clip.animOut) {
    const p = PRESET_MAP[clip.animOut.presetId]
    const dur = Math.max(0.01, clip.animOut.duration)
    const startOut = clip.duration - dur
    if (p && p.category === 'transition' && lt > startOut) {
      // mirror easing for exits so motion accelerates away
      const x = (lt - startOut) / dur
      merge(d, p.fn(1 - ease(p.ease, 1 - x), c))
    }
  }
  return d
}
