import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { statSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const transport = new StdioClientTransport({
  command: 'node',
  args: [resolve(root, 'dist/mcp/index.cjs')]
})

const client = new Client({ name: 'chitro-smoke-test', version: '1.0.0' })
await client.connect(transport)

const tools = await client.listTools()
console.log('MCP Tools registered:', tools.tools.length)

const projPath = resolve(root, 'renders/demo_project.chitro')
const outVideo = resolve(root, 'renders/demo_nvenc.mp4')

// 1. Create 1080p 30fps project
await client.callTool({
  name: 'create_project',
  arguments: { name: 'Chitro Demo', aspect: '16:9', fps: 30, background: '#141822', filePath: projPath }
})

// 2. Add environment background
await client.callTool({
  name: 'add_media_clip',
  arguments: {
    assetIdOrPath: resolve(root, 'library/environments/env_studio_desk.svg'),
    start: 0,
    duration: 3
  }
})

// 3. Add character with keyframed motion + bounce entrance
const charRes = await client.callTool({
  name: 'add_media_clip',
  arguments: {
    assetIdOrPath: resolve(root, 'library/characters/character_aria_wave.svg'),
    start: 0,
    duration: 3,
    x: 640,
    y: 580,
    animIn: 'pop',
    animLoop: 'float'
  }
})
const charClipId = JSON.parse(charRes.content[0].text).clip.id

await client.callTool({
  name: 'set_keyframe',
  arguments: { clipId: charClipId, property: 'x', time: 0, value: 520, ease: 'easeInOutCubic' }
})
await client.callTool({
  name: 'set_keyframe',
  arguments: { clipId: charClipId, property: 'x', time: 2.5, value: 860, ease: 'easeInOutCubic' }
})

// 4. Add Bangla headline text preset
await client.callTool({
  name: 'add_text_clip',
  arguments: {
    content: 'চিত্র স্টুডিও — NVENC রেন্ডার',
    presetId: 'bn-headline',
    start: 0.2,
    duration: 2.6,
    y: 180
  }
})

// 5. Add Bangla + English subtitles
await client.callTool({
  name: 'add_subtitles',
  arguments: {
    lang: 'bn',
    segments: [
      { start: 0.2, end: 1.5, text: 'স্বাগতম চিত্র স্টুডিওতে' },
      { start: 1.5, end: 2.9, text: 'Built with Keyframes, Presets & MCP' }
    ]
  }
})

// 6. Add SFX + BGM audio
await client.callTool({
  name: 'add_media_clip',
  arguments: {
    assetIdOrPath: resolve(root, 'library/sfx/sfx_pop.wav'),
    start: 0.2
  }
})
await client.callTool({
  name: 'add_media_clip',
  arguments: {
    assetIdOrPath: resolve(root, 'library/audio/bgm_calm_pad.wav'),
    start: 0,
    duration: 3,
    volume: 0.5
  }
})

// 7. Render video with RTX 5060 h264_nvenc
console.log('Starting h264_nvenc render via MCP...')
const renderRes = await client.callTool({
  name: 'render_video',
  arguments: { outputPath: outVideo, encoder: 'h264_nvenc', quality: 'high' }
})
console.log('Render result:', renderRes.content[0].text)
if (renderRes.isError) process.exit(1)

const st = statSync(outVideo)
console.log(`Output MP4 verified: ${outVideo} (${(st.size / 1024).toFixed(1)} KB)`)

await client.close()
