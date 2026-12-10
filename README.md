<div align="center">

<img src="./docs/banner.svg" alt="Chitro Studio — Minimal 2D Animation & Video Editor + MCP Server" width="100%" />

<br />

[![License: MIT](https://img.shields.io/badge/License-MIT-f0b429.svg?style=flat-square)](./LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/ARIK-999/chitro-studio/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/ARIK-999/chitro-studio/actions)
[![Version](https://img.shields.io/badge/version-1.2.0-1f2430?style=flat-square)](./CHANGELOG.md)
[![MCP Server](https://img.shields.io/badge/MCP-22%20Tools%20(stdio)-2e8b6e?style=flat-square)](#mcp-integration-claude--antigravity--cursor)
[![NVENC](https://img.shields.io/badge/FFmpeg-NVIDIA%20NVENC%20%2B%20CPU-76b900?style=flat-square)](#hardware-gpu--cpu-video-export)
[![Author](https://img.shields.io/badge/Created%20by-Ishraq%20Ahmed%20(%40ARIK--999)-blue?style=flat-square)](https://github.com/ARIK-999)

**An open-source desktop 2D animation & minimal video editor paired with a 22-tool Model Context Protocol (MCP) server.**  
Edit visually on the timeline or let AI agents direct, animate, lip-sync, and GPU-render cinema-grade Bengali (`বাংলা`) & English story videos — operating on the exact same `.chitro` project file in real time.

[Quick Start](#quick-start) • [Architecture](#architecture) • [MCP Setup](#mcp-integration-claude--antigravity--cursor) • [22 MCP Tools](#mcp-tools-reference-22-tools) • [Headless CLI](#headless-cli-rendering) • [Contributing](./CONTRIBUTING.md) • [Author & Credits](#author--credits)

</div>

---

## Why Chitro Studio?

Most AI video tools generate opaque raster clips you cannot edit, while traditional timeline editors cannot be controlled cleanly by AI agents. **Chitro Studio (`চিত্র স্টুডিও`)** bridges both worlds:

1. **Unified `.chitro` WYSIWYG Core** — Both the desktop Electron editor and the `stdio` MCP server run the exact same deterministic HTML5 Canvas 2D frame engine (`src/core/render.ts`). Every character bone, keyframe, karaoke word, and filter looks identical in live preview, browser SSE monitor, and final FFmpeg render.
2. **Auto Story Maker v2 (Voiceover + Script → Full Animated Reel)** — Drop a voiceover `.wav`/`.mp3` and a Bengali or English script to automatically generate pause-aligned word-by-word karaoke captions, **Preston Blair quantized viseme lip-sync**, secondary head/body motion, zero-overlap **Hero Insert Cutaways**, **Rule-of-Thirds Split Staging**, **18 automatic Foley SFX cues**, and atmospheric weather particles.
3. **Zero-Bloat Minimal Design** — Crisp 1px borders, neutral dark & light themes, instant bilingual UI toggle (`বাংলা` / `English`), and hardware-accelerated **NVIDIA NVENC** (`H.264`, `HEVC`, `AV1`) export.

---

## Feature Highlights

| Area | Capabilities |
| :--- | :--- |
| **Auto Story Maker v2** | Speech-pause waveform segmentation, word-by-word karaoke subtitles, Preston Blair viseme lip-sync, automatic cutaway/split-screen staging, 18 Foley SFX triggers, weather FX (`Rain`, `Fireflies`, `Dust motes`, `Embers`), story title badge & fade-to-black outro |
| **24 Rigged Characters** | Expressive 2D cut-paper rigs covering men, women, elders (`নানু`, `দাদা`, `মুরব্বি`), everyday roles (`পুলিশ অফিসার`, `ডাকপিয়ন চাচা`, `বাড়িওয়ালা সাহেব`, `ডাক্তার সাহেব`, `নববধূ`, `রিকশাচালক করিম চাচা`, `চায়ের দোকানদার মজিদ ভাই`, `দারোয়ান চাচা`), kids/teens (`রোহান`, `তুলি`, `সাদমান`, `নীলা`), shadow stranger, and `মুনি` the cat |
| **16 Story Environments** | Dhaka stairwell, living room, kitchen, midnight desk, post office, courtyard, Dhaka street & lamppost, village mud road, roadside tea stall, rainy alley, apartment rooftop, bus/train window seat, river ghat, hospital corridor, moonlit graveyard, and kacha bazar (`warm` / `night` / `dawn` / `day` moods + parallax) |
| **44 Animated Props** | Rickshaw, CNG, bus, boat, bicycle, train ticket, Taka notes/bundle/wallet/bazar bag, gold bangles, medicine, books, blue envelope, tin trunk, wedding card, newspaper, electric meter, ruti on steel plate, blue-flame stove, tea cup & kettle, rice & fish, sleeping cat, smartphone `REC`, dual waveform, Step `১৫` shoe, clock, padlock, keys, bulb, diya candle, hurricane lantern, umbrella, ambulance siren & custom bottom label pills |
| **Motion & Typography** | Full multi-track keyframe timeline (`x`, `y`, `scale`, `rotation`, `opacity`, `blur`, character rig bones) with **13 easing curves**, **55 In/Out/Loop presets**, and **14 bundled Bangla & English font presets** (Noto Sans Bengali, Hind Siliguri, Baloo Da 2, Anek Bangla, Tiro Bangla, Galada, Inter, Poppins, JetBrains Mono, etc.) |
| **Live MCP & Folder Sync** | Bidirectional `.chitro` file watching between GUI and AI agents, live SSE browser monitor (`http://127.0.0.1:4848`), plus instant `fs.watch` hot-sync for `SFX/`, `Background Music/`, and `Elements/` folders |
| **GPU & CPU Video Export** | Hardware `h264_nvenc`, `hevc_nvenc`, `av1_nvenc` (RTX 40/50 series) + CPU `libx264`, `libx265`, `libsvtav1`, `prores_ks` (MOV), `libvpx-vp9` (WebM), and animated `gif` |

---

## Architecture

```mermaid
flowchart LR
  subgraph Clients["Human & AI Directors"]
    UI["Chitro Studio Desktop UI\n(Electron + React 19 + Zustand)"]
    AI["AI Agents\n(Claude / Antigravity / Cursor)"]
    MON["MCP Live Monitor\n(SSE @ 127.0.0.1:4848)"]
  end

  subgraph Shared["Shared Deterministic Core (src/core)"]
    PROJ[".chitro Project JSON\n(Tracks • Clips • Keyframes)"]
    STORY["Auto Story Maker v2\n(Visemes • Staging • Foley)"]
    CANVAS["WYSIWYG Canvas 2D Engine\n(24 Rigs • 16 Worlds • 44 Props)"]
  end

  subgraph Output["Hardware & CPU Export"]
    FFMPEG["FFmpeg Pipeline\n(NVENC H.264 / HEVC / AV1 • ProRes • x264)"]
  end

  UI <-->|"Live File Watch & IPC"| PROJ
  AI <-->|"22 MCP Tools (stdio)"| PROJ
  AI -->|"SSE Push"| MON
  STORY --> PROJ
  PROJ --> CANVAS
  CANVAS --> UI
  CANVAS --> MON
  CANVAS -->|"Raw RGBA Pipe + Audio Mix"| FFMPEG
```

---

## Quick Start

### Prerequisites

- **Node.js** `20+` and `npm`
- **FFmpeg** & **FFprobe** installed on your `PATH` (or configured via `CHITRO_FFMPEG=/path/to/ffmpeg`)

### Run from Source

```bash
# 1. Clone the repository
git clone https://github.com/ARIK-999/chitro-studio.git
cd chitro-studio

# 2. Install dependencies
npm install

# 3. Generate procedural starter media library (SVGs & PCM WAVs)
npm run library

# 4. Build the Electron desktop app + standalone MCP server bundle
npm run build

# 5. Launch Chitro Studio in development mode (or `npm start` for production preview)
npm run dev
```

### Build Standalone Windows Installer (`.exe`)

```bash
npm run build:win
```

Produces `release/Chitro Studio Setup 1.2.0.exe` with Desktop/Start Menu shortcuts, `.chitro` double-click file association, and the bundled MCP server at `%LOCALAPPDATA%\Programs\Chitro Studio\resources\mcp\index.cjs`.

---

## Headless CLI Rendering

Render any `.chitro` project directly from the terminal without opening an interactive editor window:

```powershell
# From an installed Windows build:
"$env:LOCALAPPDATA\Programs\Chitro Studio\Chitro Studio.exe" --render my_story.chitro --out renders\output.mp4 --encoder h264_nvenc --quality high

# Or during development:
npx electron . --render my_story.chitro --out renders/output.mp4 --encoder libx264 --quality high
```

---

## MCP Integration (Claude / Antigravity / Cursor)

Building the project (`npm run build` or `npm run build:mcp`) compiles a zero-dependency standalone MCP entrypoint at:

- **From source:** `<PATH_TO_CHITRO_STUDIO>/dist/mcp/index.cjs`
- **Installed on Windows:** `C:/Users/<USERNAME>/AppData/Local/Programs/Chitro Studio/resources/mcp/index.cjs`

While the MCP server is running, it also hosts a real-time **MCP Live Monitor** at `http://127.0.0.1:4848` so you can watch every AI tool call and preview frames live in your browser.

### 1. Google Antigravity (`~/.gemini/config/mcp_config.json`)

```json
{
  "mcpServers": {
    "chitro-studio": {
      "command": "node",
      "args": [
        "C:/path/to/chitro-studio/dist/mcp/index.cjs"
      ]
    }
  }
}
```

### 2. Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "chitro-studio": {
      "command": "node",
      "args": [
        "C:\\path\\to\\chitro-studio\\dist\\mcp\\index.cjs"
      ]
    }
  }
}
```

### 3. Claude Code CLI

```bash
claude mcp add chitro-studio node /path/to/chitro-studio/dist/mcp/index.cjs
```

> **Optional Environment Variables:**
> - `CHITRO_WORKSPACE` — Custom directory containing `SFX/`, `Background Music/`, and `Elements/` folders to hot-sync into both the editor and MCP server.
> - `CHITRO_FFMPEG` — Explicit path to a custom `ffmpeg` binary.

---

## MCP Tools Reference (22 Tools)

### Story Direction & 2D Storybook Assets

| Tool | Description |
| :--- | :--- |
| `generate_story_video_from_voice_and_script` | **Auto Story Maker v2:** Converts a voiceover `.wav`/`.mp3` + Bangla/English script into a complete `9:16` or `16:9` animated reel with pause-aligned karaoke subtitles, Preston Blair viseme lip-sync, zero-overlap Insert Cutaways, Rule-of-Thirds Split Staging, auto Foley SFX, weather FX, story badge & fade-to-black outro |
| `add_character_clip` | Stage any of the **24 rigged characters** (`char_faysal`, `char_nanu`, `char_maya`, `char_rickshaw_uncle`, `char_tea_seller`, `char_police_officer`, `char_postman_chacha`, `char_young_bride_bou`, `char_landlord_bariwala`, etc.) with framing, expression, gesture, held item & lip-sync |
| `add_environment_clip` | Add any of the **16 storybook environments** (`env_dhaka_stairwell`, `env_dhaka_street`, `env_village_road`, `env_tea_stall`, `env_rainy_alley`, `env_river_ghat`, `env_graveyard_night`, `env_market_bazar`, etc.) with `warm` / `night` / `dawn` / `day` lighting & camera parallax |
| `add_prop_clip` | Place any of the **44 animated 2D cut-paper props** (`prop_rickshaw`, `prop_taka_notes`, `prop_blue_envelope`, `prop_tin_trunk_letters`, `prop_ruti_steel_plate`, `prop_smartphone_rec`, `prop_footsteps_shoe`, `prop_train_ticket`, etc.) with optional bottom label pill & custom inner text |

### Project, Media & Timeline Editing

| Tool | Description |
| :--- | :--- |
| `create_project` | Create a new `.chitro` project with aspect preset (`9:16`, `16:9`, `1:1`, `4:5`), FPS, and canvas background |
| `open_project` | Load an existing `.chitro` or `.json` project from disk |
| `save_project` | Persist the active project to disk (triggers live reload if open in the desktop editor) |
| `get_project` | Inspect the complete project tree (tracks, clips, assets, keyframes, computed duration) |
| `set_project_settings` | Update resolution, aspect ratio, frame rate, project title, or background color |
| `list_presets` | Discover all 55 animation presets, 14 Bangla/English text presets, 24 character rigs, 16 environments, 44 story props, 13 easings, and detected GPU/CPU encoders |
| `list_library_assets` | List available media files across `characters`, `environments`, `sfx`, `audio`, and `elements` |
| `add_track` | Insert a new `video` or `audio` track at the top or bottom of the timeline |
| `import_asset` | Probe (via `ffprobe`) and import an external video, image, SVG, or audio file |
| `add_media_clip` | Place an imported asset or local media path onto a track with transform and In/Out/Loop presets |
| `add_text_clip` | Add styled Bengali or English typography using presets (`bn-headline`, `bn-subtitle`, `en-title`, etc.) |
| `add_shape_clip` | Add vector `rect`, `ellipse`, or `line` graphic layers |
| `update_clip` | Modify clip timing, transforms, color filters (`blur`, `brightness`, `contrast`, `saturation`, `hue`), playback speed, audio volume/fades, or text content |
| `split_or_delete_clip` | Split a clip cleanly at any timestamp (preserving interpolated keyframes) or remove it |

### Keyframes, Subtitles & Hardware Export

| Tool | Description |
| :--- | :--- |
| `set_keyframe` | Animate any property (`x`, `y`, `scale`, `rotation`, `opacity`, `blur`, `headTilt`, `armL`, `armR`, `eyeX`, `eyeY`, `mouthOpen`, etc.) with 13 easing curves |
| `remove_keyframe` | Delete a keyframe at a timestamp or clear all keyframes on a property |
| `add_subtitles` | Build a timed Bengali or English `Subtitles` track from an array of `{ start, end, text }` caption segments |
| `render_video` | Render final `MP4`, `MOV`, `WebM`, or `GIF` via headless Electron + FFmpeg (`h264_nvenc`, `hevc_nvenc`, `av1_nvenc`, `libx264`, `prores_ks`, etc.) |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Space` | Play / Pause timeline preview |
| `S` | Split selected clip at playhead |
| `Delete` / `Backspace` | Delete selected clip |
| `Ctrl + D` | Duplicate selected clip |
| `Ctrl + Z` / `Ctrl + Y` | Undo / Redo |
| `←` / `→` | Step 1 frame backward / forward (hold `Shift` for `1s`) |
| `Home` | Jump playhead to `00:00` |
| `Ctrl + Scroll` | Zoom timeline horizontally |
| `Ctrl + S` / `Ctrl + Shift + S` | Save / Save As `.chitro` project |
| `Ctrl + E` | Open Video Export modal |

---

## Repository Structure

```text
chitro-studio/
├── .agents/skills/       # Agent skill definition (chitro-story-director)
├── .github/              # GitHub Actions CI workflow & Issue/PR templates
├── Background Music/     # Starter ambient & story background audio loops
├── Elements/             # Starter SVG graphic overlays
├── SFX/                  # 18 Foley sound effects synced with Auto Story Maker
├── build/                # Application icons (icon.ico, icon.png)
├── docs/                 # SVG banner & documentation assets
├── library/              # Bundled starter library (generated via `npm run library`)
├── scripts/              # MCP bundler, library generator & smoke-test scripts
├── src/
│   ├── core/             # Shared project model, 24 rigs, 44 props, Auto Story & Canvas renderer
│   ├── main/             # Electron main process, FFmpeg bridge & headless CLI renderer
│   ├── mcp/              # 22-tool Model Context Protocol server + Live SSE Monitor
│   ├── preload/          # Secure contextBridge IPC bindings
│   └── renderer/         # Minimal React 19 + TypeScript timeline editor UI
└── mcp-live.html         # Browser UI for the real-time MCP Live Monitor (:4848)
```

---

## Contributing

Contributions, new 2D character rigs, story environments, props, localization improvements, and MCP integrations are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before submitting a Pull Request.

---

## Author & Credits

**Chitro Studio** was conceived, designed, and created by **Ishraq Ahmed**.

- **Author:** Ishraq Ahmed ([@ARIK-999](https://github.com/ARIK-999))
- **Portfolio:** [www.ishraqahmedarik.com](https://www.ishraqahmedarik.com)
- **Email:** [ishraqahmedarik@gmail.com](mailto:ishraqahmedarik@gmail.com)
- **GitHub:** [github.com/ARIK-999](https://github.com/ARIK-999)

If you use **Chitro Studio**, its 2D character/prop rigs, or its MCP video engine in your projects, content pipelines, or research, attribution to **Ishraq Ahmed (`@ARIK-999`)** with a link back to [`github.com/ARIK-999/chitro-studio`](https://github.com/ARIK-999/chitro-studio) is deeply appreciated.

---

## License

Released as full open-source software under the [MIT License](./LICENSE) — Copyright © 2026 **Ishraq Ahmed**.
