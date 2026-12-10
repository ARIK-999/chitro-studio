// Generates a clean, minimal 256x256 Windows .ico & .png icon for Chitro Studio (no glow, no gradient)
import { mkdirSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { deflateSync } from 'zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(__dirname, '../build')
mkdirSync(outDir, { recursive: true })

const W = 256, H = 256
const rgba = Buffer.alloc(W * H * 4)

function setPx(x, y, r, g, b, a = 255) {
  if (x < 0 || x >= W || y < 0 || y >= H) return
  const i = (y * W + x) * 4
  rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; rgba[i + 3] = a
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  const cx = Math.max(rx + rad, Math.min(x, rx + rw - rad))
  const cy = Math.max(ry + rad, Math.min(y, ry + rh - rad))
  const dx = x - cx, dy = y - cy
  return (x >= rx && x < rx + rw && y >= ry && y < ry + rh) && (dx * dx + dy * dy <= rad * rad)
}

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    // Base rounded tile (#181818 with subtle #3a3a3a border)
    if (inRoundedRect(x, y, 8, 8, 240, 240, 44)) {
      if (!inRoundedRect(x, y, 13, 13, 230, 230, 40)) {
        setPx(x, y, 58, 58, 58, 255)
      } else {
        setPx(x, y, 24, 24, 24, 255)
      }
    }
  }
}

// Draw clean play/frame mark in crisp white + accent blue bar
for (let y = 64; y < 192; y++) {
  for (let x = 64; x < 192; x++) {
    // Left vertical film bar (#3d7eff)
    if (x >= 64 && x <= 84 && y >= 68 && y <= 188) {
      setPx(x, y, 61, 126, 255, 255)
    }
    // Crisp white geometric play triangle
    if (x >= 104 && x <= 192) {
      const progress = (x - 104) / 88
      const halfH = (1 - progress) * 58
      if (Math.abs(y - 128) <= halfH) {
        setPx(x, y, 240, 240, 240, 255)
      }
    }
  }
}

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const t = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0)
  return Buffer.concat([len, t, data, crc])
}

const raw = Buffer.alloc(H * (1 + W * 4))
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 4)] = 0
  rgba.copy(raw, y * (1 + W * 4) + 1, y * W * 4, (y + 1) * W * 4)
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4)
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0))
])

writeFileSync(resolve(outDir, 'icon.png'), png)

const icoHeader = Buffer.alloc(22)
icoHeader.writeUInt16LE(0, 0)
icoHeader.writeUInt16LE(1, 2)
icoHeader.writeUInt16LE(1, 4)
icoHeader[6] = 0
icoHeader[7] = 0
icoHeader[8] = 0
icoHeader[9] = 0
icoHeader.writeUInt16LE(1, 10)
icoHeader.writeUInt16LE(32, 12)
icoHeader.writeUInt32LE(png.length, 14)
icoHeader.writeUInt32LE(22, 18)

writeFileSync(resolve(outDir, 'icon.ico'), Buffer.concat([icoHeader, png]))
console.log('Generated build/icon.png and build/icon.ico')
