import type { AnimRef, TextStyle } from './types'

export const FONT_FAMILIES = [
  { family: 'Hind Siliguri', script: 'bn' },
  { family: 'Noto Sans Bengali', script: 'bn' },
  { family: 'Baloo Da 2', script: 'bn' },
  { family: 'Tiro Bangla', script: 'bn' },
  { family: 'Anek Bangla', script: 'bn' },
  { family: 'Galada', script: 'bn' },
  { family: 'Inter', script: 'en' },
  { family: 'Poppins', script: 'en' },
  { family: 'Montserrat', script: 'en' },
  { family: 'Bebas Neue', script: 'en' },
  { family: 'Playfair Display', script: 'en' },
  { family: 'JetBrains Mono', script: 'en' }
] as const

export const DEFAULT_TEXT: TextStyle = {
  content: 'Text',
  fontFamily: 'Hind Siliguri',
  fontSize: 72,
  fontWeight: 600,
  italic: false,
  color: '#ffffff',
  align: 'center',
  lineHeight: 1.25,
  letterSpacing: 0,
  strokeColor: '#000000',
  strokeWidth: 0,
  shadowColor: 'rgba(0,0,0,0.5)',
  shadowBlur: 0,
  shadowX: 0,
  shadowY: 0,
  boxColor: '',
  boxPadding: 16,
  boxRadius: 8,
  uppercase: false,
  maxWidth: 0
}

export interface TextPreset {
  id: string
  name: string
  nameBn: string
  lang: 'bn' | 'en'
  sample: string
  style: Partial<TextStyle>
  animIn?: AnimRef
  animOut?: AnimRef
  animLoop?: AnimRef
}

export const TEXT_PRESETS: TextPreset[] = [
  // ---- Bangla ----
  { id: 'bn-headline', name: 'Bold Headline', nameBn: 'বোল্ড শিরোনাম', lang: 'bn', sample: 'আজকের খবর',
    style: { fontFamily: 'Hind Siliguri', fontSize: 110, fontWeight: 700, color: '#ffffff', strokeColor: '#111111', strokeWidth: 6 },
    animIn: { presetId: 'pop', duration: 0.45 }, animOut: { presetId: 'fade', duration: 0.4 } },
  { id: 'bn-subtitle', name: 'Subtitle', nameBn: 'সাবটাইটেল', lang: 'bn', sample: 'এটি একটি উদাহরণ বাক্য',
    style: { fontFamily: 'Noto Sans Bengali', fontSize: 52, fontWeight: 500, color: '#ffffff', boxColor: 'rgba(0,0,0,0.65)', boxPadding: 14, boxRadius: 6 } },
  { id: 'bn-lower-third', name: 'Lower Third', nameBn: 'লোয়ার থার্ড', lang: 'bn', sample: 'রহিম উদ্দিন — প্রতিবেদক',
    style: { fontFamily: 'Anek Bangla', fontSize: 48, fontWeight: 600, color: '#111111', boxColor: '#f2f2f2', boxPadding: 18, boxRadius: 2, align: 'left' },
    animIn: { presetId: 'wipe-right', duration: 0.5 }, animOut: { presetId: 'wipe-left', duration: 0.4 } },
  { id: 'bn-story', name: 'Storybook', nameBn: 'গল্পের বই', lang: 'bn', sample: 'এক দেশে ছিল এক রাজা',
    style: { fontFamily: 'Tiro Bangla', fontSize: 80, fontWeight: 400, color: '#fff7e6', shadowColor: 'rgba(0,0,0,0.6)', shadowBlur: 8, shadowY: 3 },
    animIn: { presetId: 'typewriter', duration: 1.5 } },
  { id: 'bn-playful', name: 'Playful', nameBn: 'মজার', lang: 'bn', sample: 'চলো খেলি!',
    style: { fontFamily: 'Baloo Da 2', fontSize: 120, fontWeight: 800, color: '#ffd23f', strokeColor: '#1b1b1b', strokeWidth: 8 },
    animIn: { presetId: 'elastic', duration: 0.9 }, animLoop: { presetId: 'wiggle', duration: 0.6 } },
  { id: 'bn-calligraphy', name: 'Calligraphy', nameBn: 'ক্যালিগ্রাফি', lang: 'bn', sample: 'ভালোবাসা',
    style: { fontFamily: 'Galada', fontSize: 130, fontWeight: 400, color: '#ffffff' },
    animIn: { presetId: 'blur', duration: 0.8 } },
  { id: 'bn-quote', name: 'Quote', nameBn: 'উক্তি', lang: 'bn', sample: '“জ্ঞানই শক্তি”',
    style: { fontFamily: 'Hind Siliguri', fontSize: 64, fontWeight: 400, italic: false, color: '#eaeaea', maxWidth: 1200 },
    animIn: { presetId: 'word-by-word', duration: 1.2 } },
  // ---- English ----
  { id: 'en-title', name: 'Big Title', nameBn: 'বড় টাইটেল', lang: 'en', sample: 'BIG TITLE',
    style: { fontFamily: 'Bebas Neue', fontSize: 180, fontWeight: 400, color: '#ffffff', letterSpacing: 6 },
    animIn: { presetId: 'zoom-out', duration: 0.6 }, animOut: { presetId: 'fade', duration: 0.4 } },
  { id: 'en-subtitle', name: 'Subtitle', nameBn: 'ইংলিশ সাবটাইটেল', lang: 'en', sample: 'This is a subtitle line',
    style: { fontFamily: 'Inter', fontSize: 48, fontWeight: 500, color: '#ffffff', boxColor: 'rgba(0,0,0,0.65)', boxPadding: 14, boxRadius: 6 } },
  { id: 'en-lower-third', name: 'Lower Third', nameBn: 'ইংলিশ লোয়ার থার্ড', lang: 'en', sample: 'Jane Doe — Designer',
    style: { fontFamily: 'Montserrat', fontSize: 44, fontWeight: 600, color: '#ffffff', boxColor: '#1f1f1f', boxPadding: 18, boxRadius: 2, align: 'left' },
    animIn: { presetId: 'slide-right', duration: 0.5 }, animOut: { presetId: 'slide-left', duration: 0.4 } },
  { id: 'en-caption-pop', name: 'Social Caption', nameBn: 'সোশ্যাল ক্যাপশন', lang: 'en', sample: 'WAIT FOR IT',
    style: { fontFamily: 'Poppins', fontSize: 96, fontWeight: 800, color: '#ffffff', strokeColor: '#000000', strokeWidth: 10, uppercase: true },
    animIn: { presetId: 'pop', duration: 0.35 } },
  { id: 'en-elegant', name: 'Elegant Serif', nameBn: 'এলিগ্যান্ট সেরিফ', lang: 'en', sample: 'Once upon a time',
    style: { fontFamily: 'Playfair Display', fontSize: 96, fontWeight: 400, italic: true, color: '#f5f0e6' },
    animIn: { presetId: 'rise', duration: 0.8 } },
  { id: 'en-terminal', name: 'Terminal', nameBn: 'টার্মিনাল', lang: 'en', sample: '> hello world_',
    style: { fontFamily: 'JetBrains Mono', fontSize: 56, fontWeight: 500, color: '#7CFC9A', boxColor: '#0d0d0d', boxPadding: 20, boxRadius: 4, align: 'left' },
    animIn: { presetId: 'typewriter', duration: 1.2 } },
  { id: 'en-minimal-label', name: 'Minimal Label', nameBn: 'মিনিমাল লেবেল', lang: 'en', sample: 'CHAPTER ONE',
    style: { fontFamily: 'Inter', fontSize: 36, fontWeight: 600, color: '#ffffff', letterSpacing: 8, uppercase: true },
    animIn: { presetId: 'fade', duration: 0.6 }, animOut: { presetId: 'fade', duration: 0.6 } }
]

export const TEXT_PRESET_MAP: Record<string, TextPreset> = Object.fromEntries(TEXT_PRESETS.map((p) => [p.id, p]))
