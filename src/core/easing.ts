import type { EaseName, Keyframe } from './types'

const c1 = 1.70158
const c2 = c1 * 1.525
const c3 = c1 + 1

function bounceOut(x: number): number {
  const n1 = 7.5625, d1 = 2.75
  if (x < 1 / d1) return n1 * x * x
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375
  return n1 * (x -= 2.625 / d1) * x + 0.984375
}

export const EASINGS: Record<EaseName, (x: number) => number> = {
  linear: (x) => x,
  hold: () => 0,
  easeIn: (x) => x * x,
  easeOut: (x) => 1 - (1 - x) * (1 - x),
  easeInOut: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  easeInCubic: (x) => x * x * x,
  easeOutCubic: (x) => 1 - Math.pow(1 - x, 3),
  easeInOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  easeInBack: (x) => c3 * x * x * x - c1 * x * x,
  easeOutBack: (x) => 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2),
  easeInOutBack: (x) =>
    x < 0.5
      ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
      : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2,
  easeOutElastic: (x) => {
    const c4 = (2 * Math.PI) / 3
    return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1
  },
  easeOutBounce: bounceOut
}

export const EASE_NAMES = Object.keys(EASINGS) as EaseName[]

export function ease(name: EaseName | undefined, x: number): number {
  const f = EASINGS[name ?? 'linear'] ?? EASINGS.linear
  return f(Math.min(1, Math.max(0, x)))
}

/** Evaluate a keyframe list at local time t. Returns undefined if no keyframes. */
export function evalKeyframes(kfs: Keyframe[] | undefined, t: number): number | undefined {
  if (!kfs || kfs.length === 0) return undefined
  if (t <= kfs[0].t) return kfs[0].v
  const last = kfs[kfs.length - 1]
  if (t >= last.t) return last.v
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i], b = kfs[i + 1]
    if (t >= a.t && t <= b.t) {
      const span = b.t - a.t
      if (span <= 0) return b.v
      const p = ease(a.ease, (t - a.t) / span)
      return a.v + (b.v - a.v) * p
    }
  }
  return last.v
}

export function lerp(a: number, b: number, p: number) {
  return a + (b - a) * p
}
