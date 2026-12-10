import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { spawnSync } from 'child_process'
import { existsSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

// Optional voiceover input via CHITRO_TEST_VOICE env var for smoke testing
const fullVo = process.env.CHITRO_TEST_VOICE || ''
const clipVo = resolve(root, 'renders/test_voice_12s.wav')
if (fullVo && existsSync(fullVo)) {
  spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', fullVo, '-t', '12', clipVo])
}

const transport = new StdioClientTransport({
  command: 'node',
  args: [resolve(root, 'dist/mcp/index.cjs')]
})

const client = new Client({ name: 'chitro-auto-story-test', version: '1.0.0' })
await client.connect(transport)

const projPath = resolve(root, 'renders/siri_auto_story.chitro')
const outVideo = resolve(root, 'renders/siri_auto_story_reel.mp4')

const script = `ফয়সালের বাসার সিঁড়িতে স্টেপ আছে ১৪টা। কিন্তু সেই রাতে সে পা রাখলো ১৫ নম্বর স্টেপে।
ফয়সাল সিঁড়ি গোনে। শুধু রাতে নয়, ওঠার সময়ও, নামার সময়ও।
এক, দুই, তিন... ১৪। এর পেছনে কারণ আছে।`

const genRes = await client.callTool({
  name: 'generate_story_video_from_voice_and_script',
  arguments: {
    storyTitle: 'সিঁড়ি',
    authorName: 'ইশরাক আহমেদ',
    badgeIcon: 'stairs',
    script,
    voicePath: existsSync(clipVo) ? clipVo : undefined,
    aspect: '9:16',
    fps: 30,
    primaryCharacterId: 'char_faysal',
    defaultEnvId: 'env_dhaka_stairwell',
    filePath: projPath
  }
})
console.log('Auto story generated:', genRes.content[0].text)

// Also drop in a 2nd female character shot (Maya) at 6s..9s so we visually verify both male & female rigged characters!
await client.callTool({
  name: 'add_character_clip',
  arguments: {
    characterId: 'char_maya',
    start: 6.0,
    duration: 3.0,
    framing: 'mcu',
    expression: 'happy',
    gesture: 'talk',
    x: 310,
    filePath: projPath
  }
})

// And Nanu shot at 9s..12s to verify elder saree character rig!
await client.callTool({
  name: 'add_character_clip',
  arguments: {
    characterId: 'char_nanu',
    start: 9.0,
    duration: 3.0,
    framing: 'mcu',
    expression: 'happy',
    gesture: 'idle',
    x: 310,
    filePath: projPath
  }
})

console.log('Rendering 9:16 Auto Story Reel via h264_nvenc...')
const renderRes = await client.callTool(
  {
    name: 'render_video',
    arguments: {
      outputPath: outVideo,
      encoder: 'h264_nvenc',
      quality: 'high',
      filePath: projPath
    }
  },
  undefined,
  { timeout: 600000 }
)
console.log('Render output:', renderRes.content[0].text)
if (renderRes.isError) process.exit(1)

await client.close()
