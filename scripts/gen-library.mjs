// Generates starter assets in library/{characters,environments,elements,sfx,audio}
import { mkdirSync, writeFileSync } from 'fs'
import { join, resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const LIB = resolve(__dirname, '../library')

for (const cat of ['characters', 'environments', 'elements', 'sfx', 'audio']) {
  mkdirSync(join(LIB, cat), { recursive: true })
}

// ---------------- SVG CHARACTERS ----------------
const characters = {
  'character_aria_wave.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 480" width="320" height="480">
    <g id="character">
      <rect id="leg_l" x="122" y="310" width="26" height="130" rx="13" fill="#2c3340"/>
      <rect id="leg_r" x="172" y="310" width="26" height="130" rx="13" fill="#2c3340"/>
      <rect id="shoe_l" x="112" y="428" width="40" height="20" rx="10" fill="#1e222a"/>
      <rect id="shoe_r" x="168" y="428" width="40" height="20" rx="10" fill="#1e222a"/>
      <rect id="torso" x="106" y="165" width="108" height="155" rx="28" fill="#3d7eff"/>
      <rect id="arm_l" x="74" y="175" width="26" height="120" rx="13" fill="#3d7eff"/>
      <circle id="hand_l" cx="87" cy="302" r="14" fill="#f3c6a5"/>
      <g id="arm_r_wave" transform="rotate(-38 220 185)">
        <rect x="214" y="95" width="26" height="110" rx="13" fill="#3d7eff"/>
        <circle cx="227" cy="88" r="14" fill="#f3c6a5"/>
      </g>
      <rect id="neck" x="146" y="138" width="28" height="34" rx="10" fill="#e8b796"/>
      <circle id="head" cx="160" cy="96" r="52" fill="#f3c6a5"/>
      <path id="hair" d="M108 92c0-36 24-58 56-58 30 0 52 20 52 54 0 8-3 14-6 18-6-22-22-32-48-32-24 0-42 8-54 18z" fill="#23262f"/>
      <circle cx="142" cy="96" r="5" fill="#1b1d24"/>
      <circle cx="178" cy="96" r="5" fill="#1b1d24"/>
      <path id="mouth_smile" d="M145 116q15 14 30 0" fill="none" stroke="#8c4a3c" stroke-width="4" stroke-linecap="round"/>
    </g>
  </svg>`,

  'character_rafi_talk.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 480" width="320" height="480">
    <g id="character">
      <rect x="122" y="310" width="28" height="130" rx="13" fill="#323842"/>
      <rect x="170" y="310" width="28" height="130" rx="13" fill="#323842"/>
      <rect x="114" y="428" width="40" height="20" rx="9" fill="#d9dde3"/>
      <rect x="168" y="428" width="40" height="20" rx="9" fill="#d9dde3"/>
      <rect x="102" y="166" width="116" height="156" rx="26" fill="#2e8b6e"/>
      <rect x="70" y="176" width="26" height="118" rx="13" fill="#2e8b6e"/>
      <rect x="224" y="176" width="26" height="118" rx="13" fill="#2e8b6e"/>
      <circle cx="83" cy="300" r="14" fill="#d9a17c"/>
      <circle cx="237" cy="300" r="14" fill="#d9a17c"/>
      <rect x="146" y="138" width="28" height="34" rx="10" fill="#c9906b"/>
      <circle cx="160" cy="95" r="52" fill="#d9a17c"/>
      <path d="M108 86c2-34 25-52 52-52s50 18 52 52c-16-14-34-18-52-18s-36 4-52 18z" fill="#1b1b1b"/>
      <rect x="126" y="84" width="28" height="20" rx="5" fill="none" stroke="#1b1b1b" stroke-width="3.5"/>
      <rect x="166" y="84" width="28" height="20" rx="5" fill="none" stroke="#1b1b1b" stroke-width="3.5"/>
      <line x1="154" y1="94" x2="166" y2="94" stroke="#1b1b1b" stroke-width="3.5"/>
      <circle cx="140" cy="94" r="4" fill="#1b1b1b"/>
      <circle cx="180" cy="94" r="4" fill="#1b1b1b"/>
      <ellipse cx="160" cy="120" rx="10" ry="7" fill="#7a352c"/>
    </g>
  </svg>`,

  'character_bot_helper.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
    <g id="bot">
      <line x1="160" y1="36" x2="160" y2="70" stroke="#8b95a5" stroke-width="6" stroke-linecap="round"/>
      <circle cx="160" cy="30" r="11" fill="#f5b740"/>
      <rect x="92" y="70" width="136" height="104" rx="28" fill="#dce2ec" stroke="#495365" stroke-width="5"/>
      <rect x="112" y="94" width="96" height="54" rx="14" fill="#1f2530"/>
      <circle cx="140" cy="121" r="10" fill="#53b4ff"/>
      <circle cx="180" cy="121" r="10" fill="#53b4ff"/>
      <rect x="86" y="190" width="148" height="140" rx="30" fill="#dce2ec" stroke="#495365" stroke-width="5"/>
      <rect x="118" y="222" width="84" height="52" rx="10" fill="#eef2f7"/>
      <rect x="52" y="204" width="24" height="96" rx="12" fill="#9aa5b6"/>
      <rect x="244" y="204" width="24" height="96" rx="12" fill="#9aa5b6"/>
      <rect x="116" y="336" width="28" height="52" rx="10" fill="#6b7688"/>
      <rect x="176" y="336" width="28" height="52" rx="10" fill="#6b7688"/>
    </g>
  </svg>`
}

for (const [name, svg] of Object.entries(characters)) {
  writeFileSync(join(LIB, 'characters', name), svg)
}

// ---------------- SVG ENVIRONMENTS (1920x1080 flat minimal) ----------------
const environments = {
  'env_studio_desk.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <rect width="1920" height="1080" fill="#1e222b"/>
    <rect y="760" width="1920" height="320" fill="#161920"/>
    <rect x="160" y="140" width="420" height="280" rx="12" fill="#272d38" stroke="#363e4d" stroke-width="6"/>
    <rect x="1320" y="180" width="380" height="220" rx="10" fill="#252a35"/>
    <rect x="460" y="680" width="1000" height="36" rx="8" fill="#5a4332"/>
    <rect x="520" y="716" width="28" height="220" fill="#3a2b20"/>
    <rect x="1372" y="716" width="28" height="220" fill="#3a2b20"/>
    <rect x="830" y="490" width="260" height="160" rx="10" fill="#12141a" stroke="#485162" stroke-width="6"/>
    <rect x="942" y="650" width="36" height="30" fill="#485162"/>
  </svg>`,

  'env_daylight_park.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <rect width="1920" height="720" fill="#cfe8f7"/>
    <circle cx="1580" cy="190" r="82" fill="#f7d569"/>
    <ellipse cx="420" cy="210" rx="130" ry="44" fill="#ffffff"/>
    <ellipse cx="1120" cy="160" rx="160" ry="50" fill="#ffffff"/>
    <path d="M0 700 Q480 610 960 690 T1920 670 L1920 1080 L0 1080 Z" fill="#82bf78"/>
    <rect y="830" width="1920" height="110" fill="#d9ceb8"/>
    <rect x="270" y="540" width="32" height="170" fill="#6e4e37"/>
    <circle cx="286" cy="490" r="95" fill="#569e52"/>
    <rect x="1590" y="520" width="36" height="190" fill="#6e4e37"/>
    <circle cx="1608" cy="465" r="110" fill="#4c9148"/>
  </svg>`,

  'env_night_city.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <rect width="1920" height="1080" fill="#121624"/>
    <circle cx="1520" cy="180" r="56" fill="#e9ecf5"/>
    <rect x="90" y="420" width="240" height="500" fill="#1c2236"/>
    <rect x="370" y="300" width="290" height="620" fill="#212840"/>
    <rect x="700" y="470" width="260" height="450" fill="#1a2033"/>
    <rect x="1010" y="260" width="310" height="660" fill="#232b45"/>
    <rect x="1370" y="380" width="250" height="540" fill="#1d2438"/>
    <rect x="1660" y="450" width="200" height="470" fill="#191f30"/>
    <rect y="900" width="1920" height="180" fill="#0d101a"/>
    <g fill="#f5c96b">
      <rect x="420" y="360" width="32" height="42"/><rect x="490" y="360" width="32" height="42"/><rect x="560" y="430" width="32" height="42"/>
      <rect x="1070" y="330" width="34" height="44"/><rect x="1150" y="410" width="34" height="44"/><rect x="1230" y="330" width="34" height="44"/>
      <rect x="1430" y="450" width="30" height="40"/><rect x="1510" y="530" width="30" height="40"/>
    </g>
  </svg>`
}

for (const [name, svg] of Object.entries(environments)) {
  writeFileSync(join(LIB, 'environments', name), svg)
}

// ---------------- SVG EXTRA ELEMENTS ----------------
const elements = {
  'elem_speech_bubble.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 260" width="420" height="260">
    <path d="M40 24 h340 a24 24 0 0 1 24 24 v130 a24 24 0 0 1 -24 24 h-210 l-58 42 l12 -42 h-84 a24 24 0 0 1 -24 -24 v-130 a24 24 0 0 1 24 -24 z" fill="#ffffff" stroke="#1b1b1b" stroke-width="6" stroke-linejoin="round"/>
  </svg>`,
  'elem_arrow_pointer.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 160" width="360" height="160">
    <path d="M24 62 h216 v-40 l96 58 l-96 58 v-40 h-216 z" fill="#f5b740" stroke="#1b1b1b" stroke-width="6" stroke-linejoin="round"/>
  </svg>`,
  'elem_badge_star.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <polygon points="120,16 151,82 224,92 170,143 184,215 120,180 56,215 70,143 16,92 89,82" fill="#ffd23f" stroke="#1b1b1b" stroke-width="6" stroke-linejoin="round"/>
  </svg>`,
  'elem_rec_frame.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <path d="M24 84 V24 H84 M556 24 H616 V84 M616 276 V336 H556 M84 336 H24 V276" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="square"/>
    <circle cx="64" cy="58" r="10" fill="#e5484d"/>
  </svg>`
}

for (const [name, svg] of Object.entries(elements)) {
  writeFileSync(join(LIB, 'elements', name), svg)
}

// ---------------- WAV AUDIO & SFX GENERATOR (16-bit PCM, 44.1kHz mono) ----------------
function writeWav(filePath, durationSec, sampleFn) {
  const rate = 44100
  const count = Math.floor(rate * durationSec)
  const buf = Buffer.alloc(44 + count * 2)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + count * 2, 4)
  buf.write('WAVE', 8)
  buf.write('fmt ', 12)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20) // PCM
  buf.writeUInt16LE(1, 22) // mono
  buf.writeUInt32LE(rate, 24)
  buf.writeUInt32LE(rate * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(count * 2, 40)
  for (let i = 0; i < count; i++) {
    const t = i / rate
    const v = Math.max(-1, Math.min(1, sampleFn(t, durationSec)))
    buf.writeInt16LE(Math.round(v * 30000), 44 + i * 2)
  }
  writeFileSync(filePath, buf)
}

// SFX
writeWav(join(LIB, 'sfx', 'sfx_pop.wav'), 0.22, (t) => {
  const env = Math.exp(-t * 24)
  const freq = 240 + 480 * Math.exp(-t * 18)
  return Math.sin(2 * Math.PI * freq * t) * env * 0.85
})

writeWav(join(LIB, 'sfx', 'sfx_whoosh.wav'), 0.45, (t, d) => {
  const env = Math.sin((t / d) * Math.PI)
  const n = Math.sin(t * 1931) * 0.35 + Math.sin(t * 743 + Math.sin(t * 90)) * 0.4
  const sweep = Math.sin(2 * Math.PI * (140 + 360 * (t / d)) * t) * 0.35
  return (n + sweep) * env * 0.7
})

writeWav(join(LIB, 'sfx', 'sfx_chime_ding.wav'), 0.85, (t) => {
  const env = Math.exp(-t * 4.5)
  return (Math.sin(2 * Math.PI * 880 * t) * 0.6 + Math.sin(2 * Math.PI * 1320 * t) * 0.3) * env
})

writeWav(join(LIB, 'sfx', 'sfx_click.wav'), 0.08, (t) => {
  return Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t * 75) * 0.9
})

// Background Audio Loops
writeWav(join(LIB, 'audio', 'bgm_calm_pad.wav'), 6.0, (t, d) => {
  const fade = Math.min(1, t / 0.5, (d - t) / 0.6)
  const notes = [220, 277.18, 329.63, 440]
  let s = 0
  for (const f of notes) s += Math.sin(2 * Math.PI * f * t) * 0.16
  return s * fade * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.5 * t))
})

writeWav(join(LIB, 'audio', 'bgm_minimal_pulse.wav'), 4.0, (t, d) => {
  const fade = Math.min(1, t / 0.2, (d - t) / 0.3)
  const beat = (t * 2) % 1
  const kick = Math.sin(2 * Math.PI * (75 + 90 * Math.exp(-beat * 18)) * beat) * Math.exp(-beat * 7) * 0.55
  const arpFreq = [261.63, 329.63, 392.0, 523.25][Math.floor((t * 4) % 4)]
  const arp = Math.sin(2 * Math.PI * arpFreq * t) * Math.exp(-((t * 4) % 1) * 5) * 0.28
  return (kick + arp) * fade
})

console.log('Starter media library generated in:', LIB)
