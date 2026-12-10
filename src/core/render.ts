// Canvas2D frame renderer, shared by preview and export (WYSIWYG).
import { computeAnimDelta, type AnimDelta } from './animations'
import { drawEnvironmentLayer, drawRiggedCharacter } from './characters'
import { getAsset, getPropValue, projectDuration } from './project'
import { drawStoryProp, STORY_PROP_MAP } from './props'
import type { Asset, Clip, Project, StoryChrome, TextStyle } from './types'

export interface MediaProvider {
  /** Return a drawable for the asset at the given source time, or null if not ready. */
  get(asset: Asset, sourceTime: number, clipId: string): CanvasImageSource | null
}

export interface ResolvedClip {
  clip: Clip
  x: number
  y: number
  sx: number
  sy: number
  rotation: number
  opacity: number
  w: number
  h: number
  delta: AnimDelta
  filter: string
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

const BLEND: Record<string, GlobalCompositeOperation> = {
  normal: 'source-over', multiply: 'multiply', screen: 'screen', overlay: 'overlay',
  darken: 'darken', lighten: 'lighten', add: 'lighter'
}

let segmenter: Intl.Segmenter | undefined
function graphemes(s: string): string[] {
  try {
    segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(s), (x) => x.segment)
  } catch {
    return Array.from(s)
  }
}

export function fontString(t: TextStyle) {
  return `${t.italic ? 'italic ' : ''}${t.fontWeight} ${t.fontSize}px "${t.fontFamily}", "Hind Siliguri", "Noto Sans Bengali", sans-serif`
}

function setLetterSpacing(ctx: Ctx, px: number) {
  const c = ctx as unknown as { letterSpacing?: string }
  if ('letterSpacing' in c) c.letterSpacing = `${px}px`
}

/** Break text into lines respecting \n and optional max width. */
export function layoutText(ctx: Ctx, t: TextStyle): { lines: string[]; width: number; height: number; lineH: number } {
  ctx.font = fontString(t)
  setLetterSpacing(ctx, t.letterSpacing)
  const content = t.uppercase ? t.content.toUpperCase() : t.content
  const lines: string[] = []
  for (const para of content.split('\n')) {
    if (!t.maxWidth) { lines.push(para); continue }
    const words = para.split(' ')
    let cur = ''
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w
      if (ctx.measureText(test).width > t.maxWidth && cur) { lines.push(cur); cur = w } else cur = test
    }
    lines.push(cur)
  }
  const lineH = t.fontSize * t.lineHeight
  let width = 0
  for (const l of lines) width = Math.max(width, ctx.measureText(l).width)
  return { lines, width: Math.max(1, width), height: Math.max(1, lines.length * lineH), lineH }
}

function intrinsicSize(ctx: Ctx, project: Project, clip: Clip): { w: number; h: number } {
  if (clip.type === 'text' && clip.text) {
    const l = layoutText(ctx, clip.text)
    const pad = clip.text.boxColor ? clip.text.boxPadding * 2 : 0
    return { w: l.width + pad, h: l.height + pad }
  }
  if (clip.type === 'shape' && clip.shape) return { w: clip.shape.width, h: clip.shape.height }
  if (clip.type === 'character') return { w: 360, h: 680 }
  if (clip.type === 'prop' && clip.prop) {
    const def = STORY_PROP_MAP[clip.prop.propId]
    const extraH = (clip.prop.label || def?.defaultLabel) ? 68 : 0
    return { w: def?.w ?? 360, h: (def?.h ?? 260) + extraH }
  }
  if (clip.type === 'environment') return { w: project.width, h: project.height }
  const a = getAsset(project, clip.assetId)
  return { w: a?.width ?? 100, h: a?.height ?? 100 }
}

export function sourceTime(clip: Clip, t: number) {
  return clip.inPoint + (t - clip.start) * clip.speed
}

export function resolveClip(ctx: Ctx, project: Project, clip: Clip, t: number): ResolvedClip {
  const lt = t - clip.start
  const { w, h } = intrinsicSize(ctx, project, clip)
  const delta = computeAnimDelta(clip, lt, { W: project.width, H: project.height, w, h })
  const scale = getPropValue(clip, 'scale', lt)
  let opacity = getPropValue(clip, 'opacity', lt) * delta.opacity
  if (clip.fadeIn > 0 && lt < clip.fadeIn) opacity *= lt / clip.fadeIn
  if (clip.fadeOut > 0 && lt > clip.duration - clip.fadeOut) opacity *= Math.max(0, (clip.duration - lt) / clip.fadeOut)
  const blur = getPropValue(clip, 'blur', lt) + delta.blur
  const brightness = getPropValue(clip, 'brightness', lt) * delta.brightness
  const contrast = getPropValue(clip, 'contrast', lt)
  const saturation = getPropValue(clip, 'saturation', lt)
  const hue = getPropValue(clip, 'hue', lt)
  const parts: string[] = []
  if (blur > 0.01) parts.push(`blur(${blur.toFixed(2)}px)`)
  if (Math.abs(brightness - 1) > 0.001) parts.push(`brightness(${brightness.toFixed(3)})`)
  if (Math.abs(contrast - 1) > 0.001) parts.push(`contrast(${contrast.toFixed(3)})`)
  if (Math.abs(saturation - 1) > 0.001) parts.push(`saturate(${saturation.toFixed(3)})`)
  if (Math.abs(hue) > 0.01) parts.push(`hue-rotate(${hue.toFixed(1)}deg)`)
  return {
    clip,
    x: getPropValue(clip, 'x', lt) + delta.dx,
    y: getPropValue(clip, 'y', lt) + delta.dy,
    sx: scale * getPropValue(clip, 'scaleX', lt) * delta.scale * delta.scaleX,
    sy: scale * getPropValue(clip, 'scaleY', lt) * delta.scale * delta.scaleY,
    rotation: getPropValue(clip, 'rotation', lt) + delta.rotation,
    opacity: Math.max(0, Math.min(1, opacity)),
    w, h, delta,
    filter: parts.length ? parts.join(' ') : 'none'
  }
}

/** Clips visible at time t, ordered bottom-most first. Tracks[0] is the top of the stack. */
export function visibleClips(project: Project, t: number): Clip[] {
  const out: Clip[] = []
  for (let i = project.tracks.length - 1; i >= 0; i--) {
    const tr = project.tracks[i]
    if (tr.kind !== 'video' || tr.hidden) continue
    for (const c of tr.clips) if (t >= c.start && t < c.start + c.duration) out.push(c)
  }
  return out
}

/** Sample cached 50Hz voiceover RMS amplitude at timeline time t (for real-time lip-sync). */
function voiceAmplitudeAt(project: Project, t: number): number {
  const env = project.voiceEnvelope
  if (env && env.length > 0) {
    const idx = Math.floor(t * 50)
    if (idx >= 0 && idx < env.length) return env[idx]
    return 0
  }
  // Fallback: if an active subtitle clip is visible at t, simulate natural speech modulation
  for (const tr of project.tracks) {
    if (tr.muted || tr.hidden) continue
    for (const c of tr.clips) {
      if (c.role === 'subtitle' && t >= c.start && t < c.start + c.duration) {
        return 0.35 + 0.25 * Math.abs(Math.sin(t * 14))
      }
    }
  }
  return 0
}

/** Check if a word is an expressive accent keyword (numbers, quotes, dramatic Bengali markers) */
function isAccentKeyword(w: string): boolean {
  const clean = w.replace(/[।,!?'"“”‘’—\-…]/g, '')
  if (!clean) return false
  if (/[০-৯0-9]/.test(clean)) return true
  if (/["“”'‘’!?]/.test(w)) return true
  const dramatic = ['সিঁড়ি', 'সিঁড়ি', 'স্টেপ', 'দরজা', 'অন্ধকারে', 'রাত', 'ভয়', 'ভয়', 'হঠাৎ', 'চিঠি', 'নানু', 'মুনি', 'চোখ', 'কণ্ঠ', 'ফিসফিস', 'মৃত্যু', 'রক্ত', 'আলো', 'ছায়া', 'ছায়া', 'কেন', 'কেউ', 'নেই', 'রিকশা', 'টাকা', 'ট্রাংক', 'রুটি']
  return dramatic.some((kw) => clean.includes(kw))
}

function drawText(ctx: Ctx, t: TextStyle, r: ResolvedClip, lt: number, clipDur: number) {
  const l = layoutText(ctx, t)
  const pad = t.boxColor ? t.boxPadding : 0
  const left = -r.w / 2
  const top = -r.h / 2
  if (t.boxColor) {
    ctx.save()
    if (t.shadowBlur > 0) {
      ctx.shadowColor = 'rgba(0,0,0,0.55)'
      ctx.shadowBlur = 22
      ctx.shadowOffsetY = 6
    }
    ctx.fillStyle = t.boxColor
    ctx.beginPath()
    ctx.roundRect(left, top, r.w, r.h, t.boxRadius)
    ctx.fill()
    ctx.restore()
  }

  // Karaoke word-by-word highlight mode (matching সিঁড়ি / নানু / মুনি subtitles!)
  if (t.karaoke) {
    ctx.font = fontString(t)
    setLetterSpacing(ctx, t.letterSpacing)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'

    const lineTokens = l.lines.map((ln) => ln.split(/\s+/).filter(Boolean))
    const totalWords = Math.max(1, lineTokens.reduce((acc, arr) => acc + arr.length, 0))
    const prog = Math.max(0, Math.min(1, lt / Math.max(0.15, clipDur * 0.92)))
    const activeIndex = Math.floor(prog * totalWords)

    const highlightCol = t.highlightColor || '#f0b44c'
    const spokenCol = t.color || '#ffffff'
    const dimCol = t.dimColor || 'rgba(255, 255, 255, 0.36)'
    const spaceW = ctx.measureText(' ').width

    let wordCursor = 0
    lineTokens.forEach((words, lineIdx) => {
      if (!words.length) return
      const widths = words.map((w) => ctx.measureText(w).width)
      const lineW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, words.length - 1)
      let x = t.align === 'left' ? left + pad : t.align === 'right' ? left + r.w - pad - lineW : -lineW / 2
      const y = top + pad + l.lineH * (lineIdx + 0.5)

      words.forEach((word, wi) => {
        const idx = wordCursor++
        const spoken = idx <= activeIndex
        const isCurrent = idx === activeIndex
        const accent = isAccentKeyword(word)

        let col = dimCol
        if (spoken) {
          col = (accent || isCurrent) ? highlightCol : spokenCol
        }

        ctx.save()
        // Subtle scale pop on the currently spoken word
        if (isCurrent) {
          const cx = x + widths[wi] / 2
          ctx.translate(cx, y)
          ctx.scale(1.04, 1.04)
          ctx.translate(-cx, -y)
        }
        ctx.shadowColor = t.shadowColor || 'rgba(0,0,0,0.92)'
        ctx.shadowBlur = t.shadowBlur > 0 ? t.shadowBlur : 10
        ctx.shadowOffsetX = t.shadowX
        ctx.shadowOffsetY = t.shadowY || 3

        if (t.strokeWidth > 0) {
          ctx.lineJoin = 'round'
          ctx.miterLimit = 2
          ctx.strokeStyle = t.strokeColor
          ctx.lineWidth = t.strokeWidth * 2
          ctx.strokeText(word, x, y)
        }
        ctx.fillStyle = col
        ctx.fillText(word, x, y)
        ctx.restore()

        x += widths[wi] + spaceW
      })
    })
    return
  }

  ctx.textBaseline = 'middle'
  ctx.textAlign = t.align
  const ax = t.align === 'left' ? left + pad : t.align === 'right' ? left + r.w - pad : 0
  let lines = l.lines
  if (r.delta.reveal < 1) {
    const units = r.delta.revealWords ? lines.map((s) => s.split(/(\s+)/)) : lines.map(graphemes)
    const total = units.reduce((a, u) => a + u.length, 0)
    let remain = Math.floor(total * Math.max(0, r.delta.reveal))
    lines = units.map((u) => {
      const take = Math.min(u.length, remain)
      remain -= take
      return u.slice(0, take).join('')
    })
  }
  lines.forEach((line, i) => {
    if (!line) return
    const y = top + pad + l.lineH * (i + 0.5)
    if (t.shadowBlur > 0 || t.shadowX || t.shadowY) {
      ctx.shadowColor = t.shadowColor
      ctx.shadowBlur = t.shadowBlur
      ctx.shadowOffsetX = t.shadowX
      ctx.shadowOffsetY = t.shadowY
    }
    if (t.strokeWidth > 0) {
      ctx.lineJoin = 'round'
      ctx.miterLimit = 2
      ctx.strokeStyle = t.strokeColor
      ctx.lineWidth = t.strokeWidth * 2
      ctx.strokeText(line, ax, y)
      ctx.shadowColor = 'transparent'
    }
    ctx.fillStyle = t.color
    ctx.fillText(line, ax, y)
    ctx.shadowColor = 'transparent'
  })
}

function drawShape(ctx: Ctx, clip: Clip, r: ResolvedClip) {
  const s = clip.shape!
  ctx.beginPath()
  if (s.kind === 'ellipse') ctx.ellipse(0, 0, s.width / 2, s.height / 2, 0, 0, Math.PI * 2)
  else if (s.kind === 'line') { ctx.moveTo(-s.width / 2, 0); ctx.lineTo(s.width / 2, 0) }
  else if (s.radius > 0) ctx.roundRect(-r.w / 2, -r.h / 2, r.w, r.h, s.radius)
  else ctx.rect(-r.w / 2, -r.h / 2, r.w, r.h)
  if (s.kind !== 'line') { ctx.fillStyle = s.fill; ctx.fill() }
  if (s.strokeWidth > 0 || s.kind === 'line') {
    ctx.strokeStyle = s.kind === 'line' ? s.fill : s.strokeColor
    ctx.lineWidth = Math.max(1, s.kind === 'line' ? s.height : s.strokeWidth)
    ctx.stroke()
  }
}

// Cached noise tile so cut-paper film grain is super fast on 1080x1920 60fps
let grainTile: OffscreenCanvas | HTMLCanvasElement | null = null
function getGrainTile(): OffscreenCanvas | HTMLCanvasElement | null {
  if (grainTile) return grainTile
  try {
    const size = 160
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(size, size) : document.createElement('canvas')
    c.width = size; c.height = size
    const gctx = c.getContext('2d') as Ctx | null
    if (!gctx) return null
    const img = gctx.createImageData(size, size)
    const d = img.data
    for (let i = 0; i < d.length; i += 4) {
      const s = Math.sin((i * 12.9898) + 78.233) * 43758.5453
      const v = Math.floor((s - Math.floor(s)) * 255)
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255
    }
    gctx.putImageData(img, 0, 0)
    grainTile = c
    return grainTile
  } catch {
    return null
  }
}

/** Render cinema vignette, cut-paper grain, top-corner Story Badge, and outro fade-to-black. */
function drawStoryChrome(ctx: Ctx, project: Project, chrome: StoryChrome, t: number) {
  const W = project.width, H = project.height
  const dur = projectDuration(project)

  if (chrome.cinematicOverlay) {
    // Director Skill Color Grade pass
    if (chrome.colorGrade && chrome.colorGrade !== 'none') {
      ctx.save()
      if (chrome.colorGrade === 'moody-night') {
        ctx.fillStyle = 'rgba(18, 32, 54, 0.14)'
        ctx.fillRect(0, 0, W, H)
      } else if (chrome.colorGrade === 'warm-memory') {
        ctx.fillStyle = 'rgba(195, 132, 54, 0.14)'
        ctx.fillRect(0, 0, W, H)
      } else if (chrome.colorGrade === 'horror-noir') {
        ctx.fillStyle = 'rgba(10, 22, 28, 0.22)'
        ctx.fillRect(0, 0, W, H)
      } else if (chrome.colorGrade === 'dhaka-monsoon') {
        ctx.fillStyle = 'rgba(42, 62, 74, 0.16)'
        ctx.fillRect(0, 0, W, H)
      }
      ctx.restore()
    }
    // 1. Subtle radial edge vignette
    if (chrome.vignetteStrength > 0.01) {
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.35, W * 0.5, H * 0.5, Math.max(W, H) * 0.72)
      vg.addColorStop(0, 'rgba(0,0,0,0)')
      vg.addColorStop(1, `rgba(6, 7, 9, ${chrome.vignetteStrength})`)
      ctx.fillStyle = vg
      ctx.fillRect(0, 0, W, H)
    }
    // 2. Deterministic cut-paper grain texture
    if (chrome.grainStrength > 0.005) {
      const tile = getGrainTile()
      if (tile) {
        const pat = ctx.createPattern(tile as CanvasImageSource, 'repeat')
        if (pat) {
          ctx.save()
          ctx.globalAlpha = chrome.grainStrength
          ctx.globalCompositeOperation = 'overlay'
          const step = Math.floor(t * 6)
          const ox = ((step * 37) % 120) - 60
          const oy = ((step * 53) % 120) - 60
          ctx.translate(ox, oy)
          ctx.fillStyle = pat
          ctx.fillRect(-ox, -oy, W + 120, H + 120)
          ctx.restore()
        }
      }
    }
  }

  // 2.5 Optional weather / atmospheric particles + optional cinema letterbox bars
  const INDOOR_ENVS = new Set(['env_bengali_room', 'env_bengali_kitchen', 'env_midnight_desk', 'env_post_office', 'env_hospital_corridor', 'env_dhaka_stairwell', 'env_bus_train'])
  const activeEnvId = visibleClips(project, t).find((c) => c.type === 'environment' && c.environment)?.environment?.envId
  const isIndoorNow = activeEnvId ? INDOOR_ENVS.has(activeEnvId) : false

  if (chrome.atmosphere && chrome.atmosphere !== 'none' && !(chrome.atmosphere === 'rain' && isIndoorNow)) {
    ctx.save()
    if (chrome.atmosphere === 'rain') {
      ctx.strokeStyle = 'rgba(205, 228, 248, 0.32)'
      ctx.lineWidth = Math.max(1.5, W / 640)
      for (let i = 0; i < 42; i++) {
        const s = Math.sin(i * 19.37) * 43758.5453
        const f1 = s - Math.floor(s)
        const f2 = ((s * 7.1) - Math.floor(s * 7.1))
        const rx = ((f1 * (W + 180)) - (t * 160) % 180 + W) % W
        const ry = ((f2 * H) + t * 920) % H
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 54); ctx.stroke()
      }
    } else if (chrome.atmosphere === 'fireflies') {
      for (let i = 0; i < 18; i++) {
        const fx = ((Math.sin(i * 11.3 + t * 0.35) * 0.5 + 0.5) * W)
        const fy = H * (0.25 + ((Math.cos(i * 7.7 + t * 0.28) * 0.5 + 0.5) * 0.65))
        const pulse = 0.25 + 0.75 * Math.max(0, Math.sin(t * 2.8 + i * 1.9))
        ctx.fillStyle = `rgba(242, 220, 118, ${(0.55 * pulse).toFixed(3)})`
        ctx.beginPath(); ctx.arc(fx, fy, 3.2 + pulse * 2.5, 0, Math.PI * 2); ctx.fill()
      }
    } else if (chrome.atmosphere === 'fog') {
      // Drifting low-lying Dhaka winter/midnight mist clouds
      for (let i = 0; i < 8; i++) {
        const speed = 18 + (i % 3) * 8
        const fx = ((i * W * 0.28 + t * speed) % (W + 460)) - 230
        const fy = H * (0.58 + (i % 4) * 0.08) + Math.sin(t * 0.6 + i) * 14
        const rad = W * (0.36 + (i % 3) * 0.12)
        const fg = ctx.createRadialGradient(fx, fy, 10, fx, fy, rad)
        fg.addColorStop(0, 'rgba(205, 218, 232, 0.11)')
        fg.addColorStop(1, 'rgba(205, 218, 232, 0)')
        ctx.fillStyle = fg
        ctx.beginPath(); ctx.ellipse(fx, fy, rad, rad * 0.34, 0, 0, Math.PI * 2); ctx.fill()
      }
    } else if (chrome.atmosphere === 'dust' || chrome.atmosphere === 'embers') {
      const col = chrome.atmosphere === 'embers' ? '245, 138, 66' : '246, 215, 142'
      for (let i = 0; i < 20; i++) {
        const dx = ((Math.sin(i * 5.9) * 0.5 + 0.5) * W + t * (12 + (i % 5) * 4)) % W
        const dy = ((Math.cos(i * 9.3) * 0.5 + 0.5) * H - t * (chrome.atmosphere === 'embers' ? 42 : 11) + H) % H
        ctx.fillStyle = `rgba(${col}, ${0.18 + (i % 4) * 0.08})`
        ctx.beginPath(); ctx.arc(dx, dy, 2 + (i % 3) * 1.4, 0, Math.PI * 2); ctx.fill()
      }
    }
    ctx.restore()
  }

  if (chrome.letterbox) {
    const barH = Math.round(H * 0.085)
    ctx.fillStyle = '#08090b'
    ctx.fillRect(0, 0, W, barH)
    ctx.fillRect(0, H - barH, W, barH)
  }

  // 3. Top-left Story Badge (matching সিঁড়ি / নানু / মুনি — ইশরাক আহমেদ)
  if (chrome.badgeEnabled && chrome.storyTitle) {
    const scale = Math.min(W, H) / 1080
    const bx = Math.round(64 * scale)
    const by = Math.round((H > W ? 148 : 54) * scale)
    ctx.save()
    let badgeAlpha = 1
    if (chrome.fadeOutBlack > 0 && dur > chrome.fadeOutBlack && t > dur - chrome.fadeOutBlack) {
      badgeAlpha = Math.max(0, 1 - (t - (dur - chrome.fadeOutBlack)) / chrome.fadeOutBlack)
    }
    ctx.globalAlpha = badgeAlpha
    ctx.translate(bx, by)
    ctx.scale(scale, scale)

    ctx.font = '700 42px "Hind Siliguri", sans-serif'
    const titleW = ctx.measureText(chrome.storyTitle).width
    ctx.font = '500 25px "Hind Siliguri", sans-serif'
    const authorW = chrome.authorName ? ctx.measureText(chrome.authorName).width : 0
    const pillW = Math.max(titleW + 86, authorW + 86, 220)
    const pillH = chrome.authorName ? 104 : 74

    // Pill scrim
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.42)'
    ctx.shadowBlur = 22
    ctx.shadowOffsetY = 7
    ctx.fillStyle = 'rgba(32, 31, 27, 0.78)'
    ctx.beginPath()
    ctx.roundRect(0, 0, pillW, pillH, 24)
    ctx.fill()
    ctx.restore()

    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.roundRect(0, 0, pillW, pillH, 24); ctx.stroke()

    // Custom gold/blue emblem icon
    drawBadgeEmblem(ctx, chrome.badgeIcon, 22, 20)

    // Story Title
    ctx.font = '700 42px "Hind Siliguri", sans-serif'
    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    ctx.shadowColor = 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = 8
    ctx.fillText(chrome.storyTitle, 60, 13)

    // Author Name
    if (chrome.authorName) {
      ctx.font = '500 25px "Hind Siliguri", sans-serif'
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.fillText(chrome.authorName, 60, 62)
    }
    ctx.restore()
  }

  // 4. Smooth fade-to-black outro curtain
  if (chrome.fadeOutBlack > 0 && dur > chrome.fadeOutBlack && t > dur - chrome.fadeOutBlack) {
    const k = Math.min(1, Math.max(0, (t - (dur - chrome.fadeOutBlack)) / chrome.fadeOutBlack))
    ctx.save()
    ctx.fillStyle = `rgba(0,0,0,${(k * k * (3 - 2 * k)).toFixed(3)})`
    ctx.fillRect(0, 0, W, H)
    ctx.restore()
  }
}

function drawBadgeEmblem(ctx: Ctx, icon: StoryChrome['badgeIcon'], x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  if (icon === 'letter') {
    ctx.fillStyle = '#5b9bd5'
    ctx.beginPath(); ctx.roundRect(0, 4, 28, 20, 3); ctx.fill()
    ctx.strokeStyle = '#3b6ea5'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(1, 5); ctx.lineTo(14, 15); ctx.lineTo(27, 5); ctx.stroke()
    ctx.fillStyle = '#f0b44c'
    ctx.beginPath(); ctx.arc(14, 14, 2.5, 0, Math.PI * 2); ctx.fill()
  } else if (icon === 'paw') {
    ctx.fillStyle = '#f0b44c'
    ctx.beginPath(); ctx.ellipse(14, 19, 7, 5.5, 0, 0, Math.PI * 2); ctx.fill()
    for (const [px, py] of [[5, 11], [11, 7], [18, 7], [23, 11]]) {
      ctx.beginPath(); ctx.arc(px, py, 2.8, 0, Math.PI * 2); ctx.fill()
    }
  } else if (icon === 'moon') {
    ctx.fillStyle = '#f0b44c'
    ctx.beginPath()
    ctx.arc(14, 14, 11, 0.4, Math.PI * 1.8)
    ctx.quadraticCurveTo(10, 14, 21, 6)
    ctx.fill()
  } else if (icon === 'book') {
    ctx.strokeStyle = '#f0b44c'
    ctx.lineWidth = 2.6
    ctx.strokeRect(3, 4, 22, 20)
    ctx.beginPath(); ctx.moveTo(14, 4); ctx.lineTo(14, 24); ctx.stroke()
  } else {
    // Default staircase emblem (সিঁড়ি)
    ctx.strokeStyle = '#f0b44c'
    ctx.lineWidth = 3.4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(2, 23); ctx.lineTo(9, 23); ctx.lineTo(9, 16); ctx.lineTo(16, 16); ctx.lineTo(16, 9); ctx.lineTo(24, 9); ctx.lineTo(24, 4)
    ctx.stroke()
    ctx.fillStyle = '#f0b44c'
    ctx.beginPath(); ctx.arc(6, 9, 2.3, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

export function renderFrame(ctx: Ctx, project: Project, t: number, media: MediaProvider, opts: { scale?: number } = {}) {
  const k = opts.scale ?? 1
  const voiceAmp = voiceAmplitudeAt(project, t)
  ctx.save()
  ctx.setTransform(k, 0, 0, k, 0, 0)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  ctx.filter = 'none'
  ctx.fillStyle = project.background
  ctx.fillRect(0, 0, project.width, project.height)

  for (const clip of visibleClips(project, t)) {
    const lt = t - clip.start
    const r = resolveClip(ctx, project, clip, t)
    if (r.opacity <= 0.001 || Math.abs(r.sx) < 1e-4 || Math.abs(r.sy) < 1e-4) continue
    ctx.save()
    ctx.globalAlpha = r.opacity
    ctx.globalCompositeOperation = BLEND[clip.blend] ?? 'source-over'
    ctx.filter = r.filter === 'none' ? 'none' : r.filter.replace(/blur\(([\d.]+)px\)/, (_, v) => `blur(${(parseFloat(v) * k).toFixed(2)}px)`)

    if (clip.type === 'environment' && clip.environment) {
      drawEnvironmentLayer(ctx, project.width, project.height, clip.environment, lt)
      ctx.restore()
      continue
    }

    ctx.translate(r.x, r.y)
    ctx.rotate((r.rotation * Math.PI) / 180)
    ctx.scale(r.sx, r.sy)
    if (r.delta.wipe) {
      const { dir, amount } = r.delta.wipe
      const a = Math.max(0, Math.min(1, amount))
      ctx.beginPath()
      if (dir === 'right') ctx.rect(-r.w / 2, -r.h / 2, r.w * a, r.h)
      else if (dir === 'left') ctx.rect(r.w / 2 - r.w * a, -r.h / 2, r.w * a, r.h)
      else if (dir === 'down') ctx.rect(-r.w / 2, -r.h / 2, r.w, r.h * a)
      else ctx.rect(-r.w / 2, r.h / 2 - r.h * a, r.w, r.h * a)
      ctx.clip()
    }

    if (clip.type === 'character' && clip.character) {
      drawRiggedCharacter(ctx, clip.character, t, voiceAmp, {
        headTilt: getPropValue(clip, 'headTilt', lt),
        armL: getPropValue(clip, 'armL', lt),
        armR: getPropValue(clip, 'armR', lt),
        eyeX: getPropValue(clip, 'eyeX', lt),
        eyeY: getPropValue(clip, 'eyeY', lt),
        mouthOpen: getPropValue(clip, 'mouthOpen', lt)
      })
    } else if (clip.type === 'prop' && clip.prop) {
      drawStoryProp(ctx, clip.prop, lt)
    } else if (clip.type === 'text' && clip.text) {
      drawText(ctx, clip.text, r, lt, clip.duration)
    } else if (clip.type === 'shape' && clip.shape) {
      drawShape(ctx, clip, r)
    } else {
      const asset = getAsset(project, clip.assetId)
      if (asset && asset.type !== 'audio') {
        const src = media.get(asset, sourceTime(clip, t), clip.id)
        if (src) {
          try { ctx.drawImage(src, -r.w / 2, -r.h / 2, r.w, r.h) } catch { /* not decodable yet */ }
        }
      }
    }
    ctx.restore()
  }

  if (project.chrome) {
    drawStoryChrome(ctx, project, project.chrome, t)
  }

  ctx.restore()
}

/** Corner points (in project px) of a clip's box at time t, for hit-testing and handles. */
export function clipCorners(ctx: Ctx, project: Project, clip: Clip, t: number) {
  const r = resolveClip(ctx, project, clip, t)
  const cos = Math.cos((r.rotation * Math.PI) / 180), sin = Math.sin((r.rotation * Math.PI) / 180)
  const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
    const px = (u * r.w) / 2 * r.sx, py = (v * r.h) / 2 * r.sy
    return { x: r.x + px * cos - py * sin, y: r.y + px * sin + py * cos }
  })
  return { r, pts }
}

export function pointInClip(ctx: Ctx, project: Project, clip: Clip, t: number, px: number, py: number) {
  if (clip.type === 'environment') return false
  const r = resolveClip(ctx, project, clip, t)
  const a = (-r.rotation * Math.PI) / 180
  const dx = px - r.x, dy = py - r.y
  const lx = (dx * Math.cos(a) - dy * Math.sin(a)) / (r.sx || 1e-6)
  const ly = (dx * Math.sin(a) + dy * Math.cos(a)) / (r.sy || 1e-6)
  return Math.abs(lx) <= r.w / 2 && Math.abs(ly) <= r.h / 2
}
