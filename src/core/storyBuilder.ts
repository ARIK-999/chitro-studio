// Automatic Voice + Script -> Complete Bengali/English Story Video Engine
// Creates multi-track scenes (Foreground, Subtitles, Rigged Characters, Depth-Blurred Environments, Voiceover, BGM)
// matching the 1:1 storytelling craft of "সিঁড়ি (ইশরাক আহমেদ)", "নানু", and "মুনি".

import { CHARACTER_RIGS, CHARACTER_RIG_MAP, ENVIRONMENT_DEFS, ENVIRONMENT_DEF_MAP } from './characters'
import {
  createCharacterClip, createEnvironmentClip, createMediaClip, createProject, createPropClip, createTextClip, createTrack,
  setKeyframe, uid
} from './project'
import { STORY_PROPS, type StoryPropDef } from './props'
import type { Asset, CharacterExpression, CharacterGesture, EnvironmentClipData, Project, StoryChrome } from './types'

export interface AutoStoryOptions {
  storyTitle: string
  authorName: string
  badgeIcon?: StoryChrome['badgeIcon']
  script: string
  aspect?: '9:16' | '16:9' | '1:1'
  fps?: number
  /** Pre-probed voiceover asset & its 50Hz RMS peaks */
  voiceAsset?: Asset
  /** 50 samples/sec normalized amplitude envelope (0..1) */
  voicePeaks?: number[]
  /** Optional background music asset */
  bgmAsset?: Asset
  bgmVolume?: number
  /** Optional pool of SFX audio assets (from SFX/ and library/sfx/) for auto foley cueing */
  sfxAssets?: Asset[]
  /** Override atmospheric weather overlay */
  atmosphere?: StoryChrome['atmosphere']
  /** Force specific main character ID (e.g. 'char_faysal', 'char_nanu', 'char_maya') or 'auto' */
  primaryCharacterId?: string
  /** Force secondary character ID (for 2-character dialogue shots) or 'auto' */
  secondaryCharacterId?: string
  /** Default environment ID or 'auto' */
  defaultEnvId?: string
}

export interface PhraseTiming {
  text: string
  start: number
  end: number
}

/** Split Bengali or English story script into crisp subtitle-sized phrases (5-10 words each). */
export function splitScriptIntoPhrases(script: string): string[] {
  const cleaned = script
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
  if (!cleaned) return []

  // First split by newlines and strong sentence terminators (। ? ! ;)
  const rawSentences: string[] = []
  for (const line of cleaned.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    // Split keeping Bengali dari (।), ?, ! attached to phrase
    const parts = trimmed.split(/(?<=[।?!])\s+/)
    for (const p of parts) {
      if (p.trim()) rawSentences.push(p.trim())
    }
  }

  // Further break long sentences (> 10 words) at commas/dashes or balanced midpoint
  const phrases: string[] = []
  for (const sent of rawSentences) {
    const words = sent.split(/\s+/).filter(Boolean)
    if (words.length <= 10) {
      phrases.push(sent)
      continue
    }
    // Try comma / em-dash split first
    const clauses = sent.split(/(?<=[,;—\-])\s+/).filter(Boolean)
    let buf = ''
    for (const cl of clauses) {
      const candidate = buf ? `${buf} ${cl}` : cl
      const wc = candidate.split(/\s+/).length
      if (wc > 10 && buf) {
        phrases.push(buf.trim())
        buf = cl
      } else {
        buf = candidate
      }
    }
    if (buf.trim()) {
      // If a single clause is still > 11 words, chunk into ~8-word groups
      const remWords = buf.trim().split(/\s+/)
      if (remWords.length <= 11) {
        phrases.push(buf.trim())
      } else {
        for (let i = 0; i < remWords.length; i += 8) {
          phrases.push(remWords.slice(i, i + 8).join(' '))
        }
      }
    }
  }
  return phrases
}

/** Detect active speech islands from 50Hz audio peaks using adaptive energy threshold. */
export function detectSpeechIslands(peaks: number[], fpsPeaks = 50): { start: number; end: number }[] {
  if (!peaks.length) return []
  const sorted = [...peaks].sort((a, b) => a - b)
  const p20 = sorted[Math.floor(sorted.length * 0.2)] ?? 0.01
  const p85 = sorted[Math.floor(sorted.length * 0.85)] ?? 0.25
  const thresh = Math.max(0.022, p20 + (p85 - p20) * 0.14)

  const minSpeechBins = Math.round(0.16 * fpsPeaks) // 160ms
  const bridgeSilenceBins = Math.round(0.24 * fpsPeaks) // bridge pauses < 240ms

  const raw: { s: number; e: number }[] = []
  let inSpeech = false
  let curStart = 0
  let silenceRun = 0

  for (let i = 0; i < peaks.length; i++) {
    if (peaks[i] >= thresh) {
      if (!inSpeech) {
        inSpeech = true
        curStart = i
      }
      silenceRun = 0
    } else if (inSpeech) {
      silenceRun++
      if (silenceRun >= bridgeSilenceBins) {
        const endBin = i - silenceRun + 2
        if (endBin - curStart >= minSpeechBins) raw.push({ s: curStart, e: endBin })
        inSpeech = false
        silenceRun = 0
      }
    }
  }
  if (inSpeech && peaks.length - curStart >= minSpeechBins) {
    raw.push({ s: curStart, e: peaks.length })
  }

  return raw.map((x) => ({
    start: +(x.s / fpsPeaks).toFixed(3),
    end: +(Math.min(peaks.length, x.e + 2) / fpsPeaks).toFixed(3)
  }))
}

/** Align script phrases 1:1 to detected voiceover speech islands & character weights. */
export function alignPhrasesToVoice(
  phrases: string[],
  totalVoiceDur?: number,
  peaks?: number[]
): PhraseTiming[] {
  if (!phrases.length) return []

  // No voiceover file provided -> estimate natural narration speed (~2.5 words/sec, min 1.8s)
  if (!totalVoiceDur || totalVoiceDur <= 0.2) {
    let cursor = 0.2
    return phrases.map((text) => {
      const wc = Math.max(1, text.split(/\s+/).length)
      const dur = Math.max(1.8, +(wc * 0.44 + 0.35).toFixed(2))
      const seg = { text, start: +cursor.toFixed(2), end: +(cursor + dur).toFixed(2) }
      cursor += dur + 0.18
      return seg
    })
  }

  const weights = phrases.map((p) => Math.max(3, p.replace(/\s+/g, '').length))
  const totalWeight = weights.reduce((a, b) => a + b, 0)

  const islands = peaks && peaks.length > 10 ? detectSpeechIslands(peaks, 50) : []
  if (islands.length === 0) {
    // Proportional distribution across voiceover duration
    const spanStart = 0.15
    const spanEnd = Math.max(spanStart + 0.5, totalVoiceDur - 0.15)
    const usable = spanEnd - spanStart
    let cursor = spanStart
    return phrases.map((text, idx) => {
      const share = (weights[idx] / totalWeight) * usable
      const seg = {
        text,
        start: +cursor.toFixed(2),
        end: +(cursor + Math.max(0.45, share - 0.12)).toFixed(2)
      }
      cursor += share
      return seg
    })
  }

  // Map cumulative script character weight onto cumulative spoken audio time across speech islands!
  // This respects real pauses, dramatic 2s-10s silences, and phrase boundaries accurately.
  const totalSpokenSec = islands.reduce((acc, isl) => acc + Math.max(0.05, isl.end - isl.start), 0)

  const spokenTimeToTimeline = (spokenOffset: number): number => {
    let rem = Math.max(0, Math.min(totalSpokenSec, spokenOffset))
    for (const isl of islands) {
      const d = Math.max(0.05, isl.end - isl.start)
      if (rem <= d + 1e-4) return isl.start + rem
      rem -= d
    }
    return islands[islands.length - 1].end
  }

  let accWeight = 0
  return phrases.map((text, idx) => {
    const w0 = accWeight
    accWeight += weights[idx]
    const sSpoken = (w0 / totalWeight) * totalSpokenSec
    const eSpoken = (accWeight / totalWeight) * totalSpokenSec

    let start = spokenTimeToTimeline(sSpoken)
    let end = spokenTimeToTimeline(Math.max(sSpoken + 0.08, eSpoken - 0.04))
    // Snap near island edges so phrases never dangle across a long silence gap
    for (const isl of islands) {
      if (Math.abs(start - isl.end) < 0.16) start = isl.end
      if (start < isl.start && end > isl.start && isl.start - start < 0.35) start = isl.start
      if (start >= isl.start && start < isl.end && end > isl.end) {
        // If most of the phrase belongs in this island, cap at island end before a big silence
        const nextIsl = islands[islands.indexOf(isl) + 1]
        if (nextIsl && nextIsl.start - isl.end > 0.55 && (isl.end - start) >= (end - nextIsl.start)) {
          end = isl.end
        }
      }
    }
    if (end - start < 0.55) end = Math.min(totalVoiceDur, start + 0.65)
    return { text, start: +start.toFixed(2), end: +end.toFixed(2) }
  })
}

// ---------------- Semantic Scene Director (Characters, Expressions, Environments, Camera) ----------------

function inferPrimaryCharacter(script: string, forcedId?: string): string {
  if (forcedId && forcedId !== 'auto' && CHARACTER_RIG_MAP[forcedId]) return forcedId
  let best = 'char_faysal'
  let bestScore = -1
  const lower = script.toLowerCase()
  for (const rig of CHARACTER_RIGS) {
    if (rig.gender === 'animal') continue
    let score = 0
    for (const kw of rig.keywords) {
      const matches = lower.split(kw.toLowerCase()).length - 1
      score += matches * (kw.length > 3 ? 3 : 1.5)
    }
    if (score > bestScore) {
      bestScore = score
      best = rig.id
    }
  }
  return bestScore > 0 ? best : 'char_faysal'
}

function inferCharacterForShot(
  shotText: string,
  primaryId: string,
  secondaryId?: string
): { mainChar: string; guestChar?: string } {
  const lower = shotText.toLowerCase()

  // Check if two characters appear together (friend/nanu/cat + protagonist)
  const mentioned: string[] = []
  for (const rig of CHARACTER_RIGS) {
    if (rig.keywords.some((kw) => kw.length >= 3 && lower.includes(kw.toLowerCase()))) {
      mentioned.push(rig.id)
    }
  }

  if (secondaryId && secondaryId !== 'auto' && CHARACTER_RIG_MAP[secondaryId]) {
    if (mentioned.includes(secondaryId)) {
      return { mainChar: secondaryId, guestChar: mentioned.includes(primaryId) ? primaryId : undefined }
    }
  }

  if (mentioned.length >= 2) {
    const first = mentioned.includes(primaryId) ? primaryId : mentioned[0]
    const second = mentioned.find((m) => m !== first)
    return { mainChar: first, guestChar: second }
  }
  if (mentioned.length === 1) {
    return { mainChar: mentioned[0] }
  }
  return { mainChar: primaryId }
}

function matchesWord(text: string, kw: string): boolean {
  const k = kw.toLowerCase().trim()
  if (!k) return false
  // Exact substring only if long word (>=4 chars) or bounded token so 'চা' never matches 'চালকের'
  const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (k.length <= 3) {
    return new RegExp(`(?:^|[\\s,।?!;"'\\-])${escaped}(?:$|[\\s,।?!;"'\\-])`, 'i').test(text)
  }
  return text.includes(k)
}

function inferEnvironmentForShot(
  shotText: string,
  fallbackEnvId: string
): { envId: string; mood: EnvironmentClipData['mood']; flicker: boolean } {
  const lower = shotText.toLowerCase()
  let chosen = fallbackEnvId
  let best = 0
  for (const env of ENVIRONMENT_DEFS) {
    let s = 0
    for (const kw of env.keywords) {
      if (matchesWord(lower, kw)) s += kw.length >= 4 ? 3 : 2
    }
    if (s > best) { best = s; chosen = env.id }
  }

  let mood: EnvironmentClipData['mood'] = ENVIRONMENT_DEF_MAP[chosen]?.defaultMood ?? 'warm'
  if (/রাত|অন্ধকার|লোডশেডিং|ছায়া|ছায়া|ভয়|ভয়|ফিসফিস|night|dark|shadow/.test(lower)) mood = 'night'
  else if (/ভোর|সকাল|রোদ|আলো|morning|dawn/.test(lower)) mood = chosen === 'env_dhaka_stairwell' ? 'dawn' : 'day'

  const flicker = /টিমটিম|লাইট|লোডশেডিং|বিদ্যুৎ|ল্যাম্পপোস্ট|flicker/.test(lower)
  return { envId: chosen, mood, flicker }
}

function inferExpressionAndGesture(shotText: string): {
  expression: CharacterExpression
  gesture: CharacterGesture
  sweat: boolean
} {
  const lower = shotText.toLowerCase()
  let expression: CharacterExpression = 'neutral'
  let gesture: CharacterGesture = 'talk'
  let sweat = false

  if (/চমকে|স্তব্ধ|হঠাৎ|অবাক|নেই|অসম্ভব|shock|gasp/.test(lower)) {
    expression = 'shock'
    sweat = /ঘাম|ঠান্ডা|আতঙ্ক/.test(lower)
  } else if (/ভয়|ভয়|আতঙ্ক|কাঁপ|ঠান্ডা|ফিসফিস|১৫ নম্বর|fear|afraid/.test(lower)) {
    expression = 'fear'
    sweat = /ঘাম|ঠান্ডা|আতঙ্ক|কাঁপ/.test(lower)
  } else if (/হাস|খুশি|আনন্দ|ভালোবাসা|মজা|smile|laugh|happy/.test(lower)) {
    expression = 'happy'
  } else if (/কষ্ট|কান্না|কাঁদ|মন খারাপ|একা|মৃত্যু|কবর|চিঠি|দীর্ঘশ্বাস|sad|cry/.test(lower)) {
    expression = 'sad'
  } else if (/রাগ|চিৎকার|ক্ষুব্ধ|angry/.test(lower)) {
    expression = 'angry'
  } else if (/সিদ্ধান্ত|চেপে|ঠোঁট|ঠিক করলো|প্রস্তুত|দৌড়|ছুটে/.test(lower)) {
    expression = 'determined'
  }

  if (/হেডফোন|কানে|রেকর্ডিং শুন|headphone/.test(lower)) gesture = 'headphones'
  else if (/ফোন|মোবাইল|কল|ভিডিও অন|phone/.test(lower)) gesture = 'phone_ear'
  else if (/হাঁট|উঠছে|নামছে|ছুটে|পা রাখ|walk|step/.test(lower)) gesture = 'walk'
  else if (/হাত বাড়া|ধরতে|দরজা|গেট|reach/.test(lower)) gesture = 'reach'
  else if (/চুপ|নীরব|দাঁড়িয়ে|ভাবতো|চোখ বন্ধ/.test(lower)) gesture = 'folded'
  else if (/দেখো|ওই|ইশারা|আঙুল/.test(lower)) gesture = 'point'

  return { expression, gesture, sweat }
}

function inferPropForShot(shotText: string): StoryPropDef | undefined {
  const lower = shotText.toLowerCase()
  let best: StoryPropDef | undefined
  let bestScore = 0
  for (const prop of STORY_PROPS) {
    let score = 0
    for (const kw of prop.keywords) {
      if (kw && matchesWord(lower, kw)) {
        score += kw.length >= 4 ? 3 : 2
      }
    }
    if (score > bestScore) {
      bestScore = score
      best = prop
    }
  }
  return bestScore > 0 ? best : undefined
}

const INSERT_CUTAWAY_PROPS = new Set([
  'prop_blue_envelope', 'prop_tin_trunk_letters', 'prop_ruti_steel_plate', 'prop_tawa_stove',
  'prop_smartphone_rec', 'prop_dual_waveform', 'prop_footsteps_shoe', 'prop_taka_notes',
  'prop_100_taka_torn', 'prop_glasses_case_closed', 'prop_glasses_case_open', 'prop_shoulder_bag',
  'prop_taka_bundle', 'prop_bazar_bag', 'prop_gold_bangles', 'prop_newspaper',
  'prop_train_ticket', 'prop_wedding_card', 'prop_medicine_strip', 'prop_rice_fish_plate',
  'prop_sleeping_cat_mat', 'prop_framed_photo', 'prop_writing_paper_pen'
])

function inferAtmosphere(script: string, forced?: StoryChrome['atmosphere']): NonNullable<StoryChrome['atmosphere']> {
  if (forced) return forced
  if (/বৃষ্টি|ঝড়|গলি|ছাতা|rain|storm/.test(script)) return 'rain'
  if (/কুয়াশা|ধোঁয়া|fog|mist/.test(script)) return 'fog'
  if (/জোনাকি|নদী|গ্রাম|নৌকা|কবর|সন্ধ্যা|চাঁদ/.test(script)) return 'fireflies'
  if (/সিঁড়ি|সিঁড়ি|ট্রাংক|ডাকঘর|চিঠি|অন্ধকার|আলো/.test(script)) return 'dust'
  return 'none'
}

const SFX_RULES: { match: RegExp; fileKey: string; vol: number }[] = [
  { match: /রিকশা|টুংটাং|rickshaw/, fileKey: 'sfx_rickshaw_bell', vol: 0.42 },
  { match: /বৃষ্টি|ঝড়|বর্ষা|rain|storm/, fileKey: 'sfx_rain_ambient', vol: 0.28 },
  { match: /দরজা|খুলল|খুললো|খুলে|ট্রাংক|door/, fileKey: 'sfx_door_creak', vol: 0.40 },
  { match: /সিঁড়ি|সিঁড়ি|স্টেপ|হাঁট|পা রাখ|উঠছে|নামছে|footstep|step/, fileKey: 'sfx_footsteps', vol: 0.36 },
  { match: /চিঠি|খাম|কাগজ|ডাক|পত্রিকা|টিকিট|letter|paper/, fileKey: 'sfx_paper_rustle', vol: 0.44 },
  { match: /চা|কাপ|কেতলি|tea/, fileKey: 'sfx_tea_pour', vol: 0.38 },
  { match: /ঘড়ি|রাত একটা|মধ্যরাত|সময়|clock|midnight/, fileKey: 'sfx_clock_tick', vol: 0.32 },
  { match: /ফোন|রেকর্ড|ক্যামেরা|phone|rec/, fileKey: 'sfx_phone_click', vol: 0.44 },
  { match: /লাইট|বাল্ব|টিমটিম|বিদ্যুৎ|মিটার|flicker|bulb/, fileKey: 'sfx_light_buzz', vol: 0.30 },
  { match: /চমকে|অসম্ভব|হঠাৎ|শূন্যতা|ধাক্কা|shock|impact/, fileKey: 'sfx_impact', vol: 0.46 },
  { match: /ফিসফিস|আওয়াজ|কণ্ঠ|whisper|voice/, fileKey: 'sfx_whisper', vol: 0.34 },
  { match: /ভয়|ভয়|আতঙ্ক|কাঁপ|ছায়া|ছায়া|heartbeat|fear/, fileKey: 'sfx_heartbeat', vol: 0.42 }
]

function pickSfxAsset(sfxAssets: Asset[] | undefined, fileKey: string): Asset | undefined {
  if (!sfxAssets?.length) return undefined
  return sfxAssets.find((a) => a.name.toLowerCase().includes(fileKey) || a.path.toLowerCase().includes(fileKey))
}

/** Build a complete ready-to-edit & ready-to-render Story Project from Script + Voiceover! */
export function buildAutoStoryProject(opts: AutoStoryOptions): Project {
  const aspect = opts.aspect ?? '9:16'
  const width = aspect === '16:9' ? 1920 : 1080
  const height = aspect === '9:16' ? 1920 : 1080
  const fps = opts.fps ?? 60

  const phrases = splitScriptIntoPhrases(opts.script)
  const timings = alignPhrasesToVoice(phrases, opts.voiceAsset?.duration, opts.voicePeaks)

  const lastPhraseEnd = timings.length ? timings[timings.length - 1].end : (opts.voiceAsset?.duration ?? 8)
  const voiceEnd = Math.max(lastPhraseEnd, opts.voiceAsset?.duration ?? 0)
  // Hold final atmospheric frame 1.5s + 1.8s smooth fade-to-black outro (just like সিঁড়ি!)
  const outroHold = 1.5
  const outroFade = 1.8
  const totalDuration = +(voiceEnd + outroHold + outroFade).toFixed(2)

  const badgeIcon: StoryChrome['badgeIcon'] = opts.badgeIcon ?? (
    /চিঠি|নানু|ডাক/.test(opts.script) ? 'letter'
      : /বিড়াল|বিড়াল|মুনি/.test(opts.script) ? 'paw'
        : /রাত|চাঁদ/.test(opts.script) ? 'moon'
          : 'stairs'
  )

  const atmosphere = inferAtmosphere(opts.script, opts.atmosphere)

  const project = createProject({
    name: opts.storyTitle || 'নতুন গল্প',
    width,
    height,
    fps,
    background: '#121417',
    chrome: {
      cinematicOverlay: true,
      vignetteStrength: 0.38,
      grainStrength: 0.055,
      badgeEnabled: true,
      storyTitle: opts.storyTitle || 'গল্প',
      authorName: opts.authorName || 'ইশরাক আহমেদ',
      badgeIcon,
      atmosphere,
      letterbox: false,
      fadeOutBlack: outroFade
    }
  })

  if (opts.voicePeaks?.length) {
    project.voiceEnvelope = opts.voicePeaks
  }

  // Create clean storytelling track hierarchy
  const fgTrack = createTrack('video', 'Foreground')
  const subTrack = createTrack('video', 'Subtitles')
  const propTrack = createTrack('video', 'Props')
  const charTrack = createTrack('video', 'Characters')
  const char2Track = createTrack('video', 'Guest Character')
  const bgTrack = createTrack('video', 'Environments')
  const voTrack = createTrack('audio', 'Voiceover')
  const sfxTrack = createTrack('audio', 'SFX Foley')
  const bgmTrack = createTrack('audio', 'BGM & Ambience')

  project.tracks = [subTrack, fgTrack, propTrack, charTrack, char2Track, bgTrack, voTrack, sfxTrack, bgmTrack]

  // 1. Add Voiceover & BGM audio clips
  if (opts.voiceAsset) {
    project.assets.push(opts.voiceAsset)
    const voClip = createMediaClip(project, opts.voiceAsset, 0, {
      name: opts.voiceAsset.name,
      duration: opts.voiceAsset.duration ?? voiceEnd,
      volume: 1.0,
      role: 'voiceover'
    })
    voTrack.clips.push(voClip)
  }

  if (opts.bgmAsset) {
    project.assets.push(opts.bgmAsset)
    const bgmSrcDur = opts.bgmAsset.duration ?? 30
    // Loop BGM seamlessly across the entire story with gentle fade-out at outro
    let tCursor = 0
    let idx = 0
    while (tCursor < totalDuration - 0.2 && idx < 40) {
      const segDur = Math.min(bgmSrcDur, totalDuration - tCursor)
      const c = createMediaClip(project, opts.bgmAsset, +tCursor.toFixed(2), {
        name: `${opts.bgmAsset.name} (${idx + 1})`,
        duration: +segDur.toFixed(2),
        volume: opts.bgmVolume ?? 0.22,
        fadeIn: idx === 0 ? 0.8 : 0.15,
        fadeOut: tCursor + segDur >= totalDuration - 0.25 ? outroFade : 0.15
      })
      bgmTrack.clips.push(c)
      tCursor += segDur
      idx++
    }
  }

  // 2. Add Word-by-Word Karaoke Subtitles (safe Reels zone y = 76% in 9:16, 85% in 16:9)
  const subY = Math.round(height > width ? height * 0.76 : height * 0.84)
  const subMaxW = Math.round(width * 0.82)
  const subFontSize = height > width ? 48 : 46

  for (const seg of timings) {
    const dur = Math.max(0.45, +(seg.end - seg.start).toFixed(3))
    const sub = createTextClip(project, seg.text, seg.start, 'bn-subtitle', {
      id: uid('sub'),
      duration: dur,
      role: 'subtitle',
      animIn: { presetId: 'rise', duration: Math.min(0.22, dur * 0.25) },
      fadeOut: Math.min(0.16, dur * 0.2),
      text: {
        content: seg.text,
        fontFamily: 'Hind Siliguri',
        fontSize: subFontSize,
        fontWeight: 700,
        italic: false,
        color: '#ffffff',
        highlightColor: '#f0b44c',
        dimColor: 'rgba(255, 255, 255, 0.36)',
        karaoke: true,
        align: 'center',
        lineHeight: 1.32,
        letterSpacing: -0.3,
        strokeColor: '#000000',
        strokeWidth: 0,
        shadowColor: 'rgba(0, 0, 0, 0.94)',
        shadowBlur: 10,
        shadowX: 0,
        shadowY: 3,
        boxColor: 'rgba(12, 11, 9, 0.62)',
        boxPadding: 20,
        boxRadius: 24,
        uppercase: false,
        maxWidth: subMaxW
      }
    })
    sub.transform.x = Math.round(width * 0.5)
    sub.transform.y = subY
    subTrack.clips.push(sub)
  }

  // 3. Group subtitle phrases into cinematic 4s–8s Story Shots (alternating CU / MCU framing & camera push-ins!)
  const primaryChar = inferPrimaryCharacter(opts.script, opts.primaryCharacterId)
  const defaultEnv = (opts.defaultEnvId && opts.defaultEnvId !== 'auto' && ENVIRONMENT_DEF_MAP[opts.defaultEnvId])
    ? opts.defaultEnvId
    : inferEnvironmentForShot(opts.script, 'env_bengali_room').envId

  interface ShotGroup { start: number; end: number; texts: string[] }
  const shots: ShotGroup[] = []
  if (timings.length === 0) {
    shots.push({ start: 0, end: totalDuration, texts: [opts.storyTitle] })
  } else {
    let cur: ShotGroup = { start: 0, end: timings[0].end, texts: [timings[0].text] }
    for (let i = 1; i < timings.length; i++) {
      const seg = timings[i]
      const spanIfMerged = seg.end - cur.start
      const curEnv = inferEnvironmentForShot(cur.texts.join(' '), defaultEnv).envId
      const segEnv = inferEnvironmentForShot(seg.text, defaultEnv).envId
      const curProp = inferPropForShot(cur.texts.join(' '))?.id
      const segProp = inferPropForShot(seg.text)?.id
      const sceneChanged = segEnv !== curEnv || (!!segProp && segProp !== curProp)
      // Cut on scene/prop shift, dramatic pause > 0.6s, or shot duration > 6.2s
      if (sceneChanged || spanIfMerged > 6.2 || (seg.start - cur.end > 0.60 && cur.end - cur.start >= 2.2)) {
        // Extend current shot seamlessly up to the next shot's start (no black gaps!)
        cur.end = seg.start
        shots.push(cur)
        cur = { start: seg.start, end: seg.end, texts: [seg.text] }
      } else {
        cur.end = seg.end
        cur.texts.push(seg.text)
      }
    }
    cur.end = totalDuration
    shots.push(cur)
  }

  const framings: ('mcu' | 'cu' | 'mcu' | 'full')[] = ['mcu', 'cu', 'mcu', 'cu']

  shots.forEach((shot, sIdx) => {
    const shotDur = Math.max(0.5, +(shot.end - shot.start).toFixed(3))
    const shotText = shot.texts.join(' ')
    const framing = framings[sIdx % framings.length]

    const { envId, mood, flicker } = inferEnvironmentForShot(shotText, defaultEnv)
    const envDef = ENVIRONMENT_DEF_MAP[envId]

    // Background plane (crisp gouache gradients without expensive full-screen CSS blur per frame)
    const bgClip = createEnvironmentClip(project, envId, shot.start, {
      duration: shotDur,
      name: `${envDef?.nameBn ?? envId}`,
      environment: {
        envId,
        layer: 'bg',
        mood,
        flicker,
        cameraPanX: (sIdx % 2 === 0 ? 1 : -1) * 3.5,
        cameraZoom: framing === 'cu' ? 0.06 : 0.035
      }
    })
    bgTrack.clips.push(bgClip)

    // Foreground parallax railing / particles plane when available
    if (envDef?.hasForeground) {
      const fgClip = createEnvironmentClip(project, envId, shot.start, {
        duration: shotDur,
        name: `${envDef.nameBn} (FG)`,
        environment: {
          envId,
          layer: 'fg',
          mood,
          flicker: false,
          cameraPanX: (sIdx % 2 === 0 ? -1 : 1) * 6,
          cameraZoom: 0.07
        }
      })
      fgTrack.clips.push(fgClip)
    }

    // Character acting & camera push-in keyframes
    const { mainChar, guestChar } = inferCharacterForShot(shotText, primaryChar, opts.secondaryCharacterId)
    const { expression, gesture, sweat } = inferExpressionAndGesture(shotText)

    const twoShot = !!guestChar
    const mainClip = createCharacterClip(project, mainChar, shot.start, {
      duration: shotDur,
      framing: twoShot ? 'mcu' : framing,
      character: {
        characterId: mainChar,
        expression,
        gesture,
        talk: true,
        sweat,
        eyeX: twoShot ? -0.35 : (sIdx % 3 === 1 ? 0.2 : -0.1),
        eyeY: 0,
        headTilt: sIdx % 2 === 0 ? 1.5 : -1.5,
        armL: 0,
        armR: 0,
        mouthOpen: 0,
        flipX: false
      }
    })

    if (twoShot) {
      mainClip.transform.x = Math.round(width * 0.64)
      mainClip.transform.scale *= 0.88
    }

    // Apply subtle expressive motion loops & dramatic entrances based on story beat
    if (expression === 'fear') {
      mainClip.animLoop = { presetId: 'tremble-fear', duration: 0.25 }
    } else if (expression === 'shock') {
      mainClip.animIn = { presetId: 'dramatic-punch', duration: Math.min(0.45, shotDur * 0.25) }
    } else if (mood === 'night' && sIdx > 0) {
      mainClip.animLoop = { presetId: 'handheld-tension', duration: 4.0 }
    }

    // Auto-stage relevant 2D Storybook Prop using film composition:
    //  A) Dedicated Hero Insert Cutaway (for tight object beats like চিঠি, রুটি-প্লেট, ফোন REC, টাকা — zero overlap!)
    //  B) Rule-of-Thirds Split Staging (for rickshaw, boat, bicycle, umbrella beside character)
    const propDef = inferPropForShot(shotText)
    let isInsertCutaway = false
    if (propDef) {
      const isPortrait = height >= width
      const isCeiling = propDef.id === 'prop_hanging_bulb' || propDef.id === 'prop_ceiling_fan'
      const isTransport = propDef.category === 'transport'
      isInsertCutaway = !twoShot && !isCeiling && INSERT_CUTAWAY_PROPS.has(propDef.id)

      const propX = isInsertCutaway
        ? Math.round(width * 0.5)
        : isCeiling
          ? Math.round(width * 0.25)
          : twoShot
            ? Math.round(width * 0.5)
            : Math.round(width * 0.28)
      const propY = isInsertCutaway
        ? Math.round(height * (isPortrait ? 0.44 : 0.45))
        : isCeiling
          ? Math.round(height * 0.20)
          : Math.round(height * 0.56)
      const propScale = isInsertCutaway
        ? (isPortrait ? 1.32 : 1.05)
        : isCeiling
          ? (isPortrait ? 0.90 : 0.78)
          : isTransport
            ? (isPortrait ? 0.88 : 0.78)
            : (isPortrait ? 0.86 : 0.75)

      const pClip = createPropClip(project, propDef.id, shot.start, {
        duration: shotDur,
        animIn: { presetId: 'anticipate-pop', duration: Math.min(0.48, shotDur * 0.28) },
        animLoop: propDef.id === 'prop_smartphone_rec' || propDef.id === 'prop_dual_waveform'
          ? { presetId: 'handheld-tension', duration: 3.5 }
          : { presetId: 'float', duration: 3.0 },
        fadeOut: 0.2,
        transform: {
          x: propX,
          y: propY,
          scale: propScale,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1
        }
      })
      // Subtle hero zoom-in on insert cutaway
      if (isInsertCutaway) {
        setKeyframe(pClip, 'scale', 0, propScale, 'easeOutCubic')
        setKeyframe(pClip, 'scale', shotDur, +(propScale * 1.08).toFixed(4), 'easeInOut')
        // Slight background dimming behind insert cutaway for maximum storytelling focus
        bgClip.filters.brightness = 0.82
      }
      propTrack.clips.push(pClip)

      if (!twoShot && !isCeiling && !isInsertCutaway) {
        mainClip.transform.x = Math.round(width * 0.68)
        mainClip.transform.scale = +(mainClip.transform.scale * 0.82).toFixed(4)
        if (mainClip.character) mainClip.character.eyeX = -0.35
      }
    }

    // Add smooth cinematic push-in keyframe on character (unless shot is a clean Hero Insert Cutaway)
    if (!isInsertCutaway) {
      const s0 = mainClip.transform.scale
      const s1 = +(s0 * (framing === 'cu' ? 1.065 : 1.045)).toFixed(4)
      setKeyframe(mainClip, 'scale', 0, s0, 'easeInOut')
      setKeyframe(mainClip, 'scale', shotDur, s1, 'easeInOut')
      charTrack.clips.push(mainClip)
    }

    if (guestChar && !isInsertCutaway) {
      const guestClip = createCharacterClip(project, guestChar, shot.start, {
        duration: shotDur,
        framing: 'mcu',
        character: {
          characterId: guestChar,
          expression: expression === 'happy' ? 'happy' : 'neutral',
          gesture: 'idle',
          talk: false,
          eyeX: 0.35,
          eyeY: 0,
          headTilt: -2,
          armL: 0,
          armR: 0,
          mouthOpen: 0,
          flipX: false
        }
      })
      guestClip.transform.x = Math.round(width * 0.31)
      guestClip.transform.y = Math.round(mainClip.transform.y + 24)
      guestClip.transform.scale = +(mainClip.transform.scale * 0.9).toFixed(4)
      char2Track.clips.push(guestClip)
    }

    // Auto SFX Foley cueing for immersive story sound design
    if (opts.sfxAssets?.length) {
      let matchedSfx = 0
      for (const rule of SFX_RULES) {
        if (matchedSfx >= 2) break
        if (rule.match.test(shotText)) {
          const sfxAsset = pickSfxAsset(opts.sfxAssets, rule.fileKey)
          if (sfxAsset) {
            if (!project.assets.some((a) => a.id === sfxAsset.id)) project.assets.push(sfxAsset)
            const sfxDur = Math.min(shotDur, sfxAsset.duration ?? 2.0)
            sfxTrack.clips.push(createMediaClip(project, sfxAsset, +(shot.start + matchedSfx * 0.45).toFixed(2), {
              name: sfxAsset.name,
              duration: +Math.max(0.25, sfxDur).toFixed(2),
              volume: rule.vol,
              fadeIn: 0.05,
              fadeOut: 0.18
            }))
            matchedSfx++
          }
        }
      }
      // Subtle scene transition whoosh between major shots
      if (sIdx > 0 && matchedSfx === 0) {
        const whoosh = pickSfxAsset(opts.sfxAssets, 'sfx_whoosh')
        if (whoosh) {
          if (!project.assets.some((a) => a.id === whoosh.id)) project.assets.push(whoosh)
          sfxTrack.clips.push(createMediaClip(project, whoosh, +Math.max(0, shot.start - 0.12).toFixed(2), {
            name: whoosh.name,
            duration: Math.min(0.65, whoosh.duration ?? 0.6),
            volume: 0.22,
            fadeIn: 0.04,
            fadeOut: 0.15
          }))
        }
      }
    }
  })

  // Clean up empty optional tracks if unused
  project.tracks = project.tracks.filter(
    (tr) => (tr.name !== 'Guest Character' && tr.name !== 'Props' && tr.name !== 'SFX Foley') || tr.clips.length > 0
  )
  return project
}
