// Unit tests for the pure editing core. Run: npm test
import { build } from 'esbuild'
import { mkdtempSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import { join, resolve, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import test from 'node:test'
import assert from 'node:assert/strict'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dir = mkdtempSync(join(tmpdir(), 'chitro-test-'))
const out = join(dir, 'core.mjs')
await build({ entryPoints: [resolve(root, 'src/core/index.ts')], outfile: out, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' })
const core = await import(pathToFileURL(out).href)
rmSync(dir, { recursive: true, force: true })

const {
  createProject, createTextClip, createShapeClip, resizeProject, rippleDelete, pasteClip, cloneClip,
  trimClipTo, moveClipLayer, closeGaps, moveTrack, centerClip, buildSubtitleCues, toSrt, toVtt, nextEditPoint, prevEditPoint, zoomToFit, splitClip, normalizeProject, setKeyframe, findClip
} = core

function sample() {
  const p = createProject({ name: 't', width: 1080, height: 1920 })
  const tr = p.tracks[0]
  const a = createTextClip(p, 'a', 0); a.duration = 2
  const b = createTextClip(p, 'b', 2); b.duration = 3
  const c = createTextClip(p, 'c', 6); c.duration = 1
  tr.clips.push(a, b, c)
  return { p, tr, a, b, c }
}

test('resizeProject remaps base + keyframed position and scale', () => {
  const { p, a } = sample()
  a.transform.x = 540; a.transform.y = 960; a.transform.scale = 2
  setKeyframe(a, 'x', 0, 100); setKeyframe(a, 'y', 0, 200)
  resizeProject(p, 1920, 1080)
  assert.equal(p.width, 1920); assert.equal(p.height, 1080)
  assert.equal(a.transform.x, 960); assert.equal(a.transform.y, 540)
  assert.equal(a.keyframes.x[0].v, Math.round(100 * 1920 / 1080))
  assert.equal(a.keyframes.y[0].v, Math.round(200 * 1080 / 1920))
  assert.ok(Math.abs(a.transform.scale - 2 * (1080 / 1920)) < 1e-3)
})

test('resizeProject ignores invalid sizes', () => {
  const { p } = sample()
  resizeProject(p, 0, 100); resizeProject(p, -5, 5)
  assert.equal(p.width, 1080)
})

test('rippleDelete closes the gap on the same track only', () => {
  const { p, tr, a, b, c } = sample()
  assert.ok(rippleDelete(p, b.id))
  assert.equal(tr.clips.length, 2)
  assert.equal(a.start, 0)
  assert.equal(c.start, 3)
})

test('rippleDelete refuses locked tracks', () => {
  const { p, tr, b } = sample()
  tr.locked = true
  assert.equal(rippleDelete(p, b.id), false)
  assert.equal(tr.clips.length, 3)
})

test('pasteClip clones with new id and respects track kind / lock', () => {
  const { p, tr, a } = sample()
  const copy = pasteClip(p, a, tr.id, 10, false)
  assert.ok(copy && copy.id !== a.id && copy.start === 10 && tr.clips.includes(copy))
  tr.locked = true
  const other = pasteClip(p, a, tr.id, 1, false)
  assert.ok(other)
  assert.notEqual(findClip(p, other.id).track.id, tr.id)
  assert.equal(pasteClip(p, a, undefined, 0, true) !== undefined, true) // audio track exists
})

test('cloneClip is a deep copy', () => {
  const { a } = sample()
  const k = cloneClip(a, 4)
  k.transform.x = 1
  assert.notEqual(a.transform.x, 1)
  assert.equal(k.start, 4)
})

test('trimClipTo trims start (advancing inPoint) and end', () => {
  const { p, b } = sample()
  b.inPoint = 1; b.speed = 2
  assert.ok(trimClipTo(p, b.id, 3, 'start'))
  assert.equal(b.start, 3); assert.equal(b.duration, 2); assert.equal(b.inPoint, 3)
  assert.ok(trimClipTo(p, b.id, 4, 'end'))
  assert.equal(b.duration, 1)
  assert.equal(trimClipTo(p, b.id, 3.01, 'end'), false) // too short
  assert.equal(trimClipTo(p, b.id, 2, 'start'), false)  // would extend
})

test('moveClipLayer swaps draw order within a track', () => {
  const { p, tr, a, b } = sample()
  assert.ok(moveClipLayer(p, a.id, 1))
  assert.equal(tr.clips[1].id, a.id); assert.equal(tr.clips[0].id, b.id)
  assert.equal(moveClipLayer(p, tr.clips[0].id, -1), false)
})

test('next / prev edit point', () => {
  const { p } = sample()
  p.markers.push({ id: 'm', t: 5.5, label: 'M', color: '#fff' })
  assert.equal(nextEditPoint(p, 0), 2)
  assert.equal(nextEditPoint(p, 5), 5.5)
  assert.equal(prevEditPoint(p, 6), 5.5)
  assert.equal(prevEditPoint(p, 0), undefined)
  assert.equal(nextEditPoint(p, 7), undefined)
})

test('zoomToFit stays in range', () => {
  assert.equal(zoomToFit(0, 500), 80)
  assert.ok(zoomToFit(10, 1000) >= 8 && zoomToFit(10, 1000) <= 600)
  assert.equal(zoomToFit(100000, 500), 8)
})

test('splitClip keeps keyframes continuous', () => {
  const { p, a } = sample()
  a.duration = 4
  setKeyframe(a, 'x', 0, 0, 'linear'); setKeyframe(a, 'x', 4, 400, 'linear')
  const right = splitClip(p, a.id, 2)
  assert.ok(right)
  assert.equal(right.keyframes.x[0].v, 200)
  assert.equal(a.duration, 2)
})

test('normalizeProject fills defaults for sparse input', () => {
  const n = normalizeProject({ name: 'x', tracks: [{ kind: 'video', name: 'V', clips: [{ type: 'shape' }] }] })
  assert.equal(n.tracks[0].clips[0].shape.kind, 'rect')
  assert.ok(Array.isArray(n.markers))
})

test('closeGaps packs clips and keeps order', () => {
  const { p, tr, a, b, c } = sample()
  assert.equal(closeGaps(p, tr.id), 1)
  assert.deepEqual([a.start, b.start, c.start], [0, 2, 5])
  tr.locked = true
  assert.equal(closeGaps(p, tr.id), 0)
})

test('moveTrack swaps stack order and bounds-checks', () => {
  const { p } = sample()
  const first = p.tracks[0].id
  assert.ok(moveTrack(p, first, 1))
  assert.equal(p.tracks[1].id, first)
  assert.equal(moveTrack(p, p.tracks[0].id, -1), false)
})

test('centerClip centers base and keyframed axes', () => {
  const { p, a } = sample()
  setKeyframe(a, 'x', 0, 5)
  centerClip(p, a, 'both')
  assert.equal(a.transform.x, 540); assert.equal(a.transform.y, 960); assert.equal(a.keyframes.x[0].v, 540)
})

test('subtitle export: srt + vtt, role preferred over plain text', () => {
  const { p, a, b } = sample()
  a.text.content = 'hello'; b.text.content = 'বাংলা'
  b.role = 'subtitle'
  let cues = buildSubtitleCues(p)
  assert.equal(cues.length, 1); assert.equal(cues[0].text, 'বাংলা')
  b.role = undefined
  cues = buildSubtitleCues(p)
  assert.ok(cues.length >= 2)
  const srt = toSrt([{ start: 3661.5, end: 3662.0004, text: 'x' }])
  assert.equal(srt, '1\n01:01:01,500 --> 01:01:02,000\nx\n')
  assert.ok(toVtt([{ start: 0, end: 1, text: 'y' }]).startsWith('WEBVTT\n\n00:00:00.000 --> 00:00:01.000'))
})
