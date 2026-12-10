import { build } from 'esbuild'
import { copyFileSync, existsSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

mkdirSync(resolve(root, 'dist/mcp'), { recursive: true })

await build({
  entryPoints: [resolve(root, 'src/mcp/index.ts')],
  outfile: resolve(root, 'dist/mcp/index.cjs'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  sourcemap: false,
  logLevel: 'info'
})

await build({
  entryPoints: [resolve(root, 'src/mcp/preview-entry.ts')],
  outfile: resolve(root, 'dist/mcp/preview-engine.js'),
  bundle: true,
  platform: 'browser',
  target: 'es2020',
  format: 'iife',
  sourcemap: false,
  logLevel: 'info'
})

const htmlSrc = resolve(root, 'mcp-live.html')
if (existsSync(htmlSrc)) {
  copyFileSync(htmlSrc, resolve(root, 'dist/mcp/mcp-live.html'))
}
