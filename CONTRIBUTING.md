# Contributing to Chitro Studio

Thank you for your interest in contributing to **Chitro Studio** (created by [Ishraq Ahmed](https://github.com/ARIK-999))! Whether you are fixing a bug, adding a rigged 2D character or Bengali/English story prop, improving FFmpeg/NVENC rendering, or extending the Model Context Protocol (MCP) server, contributions are warmly welcome.

---

## Development Setup

### Prerequisites

- **Node.js** `>= 20.0.0` and `npm`
- **FFmpeg** & **FFprobe** installed and available on your system `PATH` (or pointed to via `CHITRO_FFMPEG`)
- *(Optional)* NVIDIA GPU with NVENC support (`h264_nvenc`, `hevc_nvenc`, `av1_nvenc`) for hardware-accelerated video export

### Install & Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/ARIK-999/chitro-studio.git
cd chitro-studio

# 2. Install dependencies
npm install

# 3. Generate procedural starter media library (SVGs & PCM WAVs)
npm run library

# 4. Run TypeScript checks & build both desktop + MCP bundles
npm run typecheck
npm run build

# 5. Launch Chitro Studio in live-reload development mode
npm run dev
```

---

## Project Architecture

Both the desktop GUI and the `stdio` MCP server share the exact same core data model and deterministic canvas renderer (`src/core/`):

```text
src/
├── core/               # Shared engine (zero Electron-UI coupling)
│   ├── types.ts        # .chitro project schema, tracks, clips, keyframes
│   ├── project.ts      # Project factory, clip splitting, keyframe interpolation
│   ├── render.ts       # Deterministic HTML5 Canvas 2D frame renderer (WYSIWYG)
│   ├── characters.ts   # 24 rigged 2D cut-paper characters + Preston Blair viseme lip-sync
│   ├── props.ts        # 16 environments + 44 animated 2D story props
│   ├── storyBuilder.ts # Auto Story Maker v2 (voiceover + script -> full timeline)
│   ├── animations.ts   # 55 entrance, exit & loop motion presets
│   ├── textPresets.ts  # 14 Bengali & English typography presets
│   ├── easing.ts       # 13 easing curves
│   ├── encoders.ts     # FFmpeg NVENC & CPU encoder argument builders
│   └── node.ts         # FFprobe inspection, waveform peaks, library scanner
├── main/               # Electron main process, media:// protocol, headless CLI render
├── preload/            # Typed contextBridge IPC surface (window.chitro)
├── renderer/           # React 19 + Zustand minimal 1px-border desktop editor UI
└── mcp/                # Standalone 22-tool Model Context Protocol server + Live Monitor
```

---

## Common Contribution Workflows

### Adding a New Character, Environment, or Prop
1. Register the definition and Canvas 2D vector draw routine in `src/core/characters.ts` or `src/core/props.ts`.
2. Add semantic keyword triggers in `src/core/storyBuilder.ts` if Auto Story Maker should automatically stage it from Bangla or English scripts.
3. Verify rendering in both the desktop preview (`npm run dev`) and MCP `list_presets`.

### Adding or Updating an MCP Tool
1. Define the tool with Zod parameter schemas in `src/mcp/index.ts`.
2. Call `pushLiveState(...)` so connected SSE Live Monitor clients (`http://127.0.0.1:4848`) reflect real-time agent edits.
3. Rebuild the standalone bundle via `npm run build:mcp` and document the tool in `README.md`.

---

## Pull Request Checklist

- [ ] `npm run typecheck` passes with zero TypeScript errors.
- [ ] `npm run build` succeeds cleanly for main, preload, renderer, and MCP targets.
- [ ] No personal absolute filesystem paths, API keys, or large binary renders (`renders/`, `release/`) are committed.
- [ ] UI additions respect Chitro Studio's minimal neutral aesthetic (clean 1px borders, dark & light theme CSS variables, and bilingual `bn`/`en` labels in `src/renderer/src/i18n.ts` where applicable).

---

## License

By contributing to Chitro Studio, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
