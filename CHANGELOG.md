# Changelog

All notable changes to **Chitro Studio** are documented in this file.

## [Unreleased]

### Added
- Copy / cut / paste clips, ripple delete, trim-to-playhead, bring forward / send backward, nudge with `Alt+Arrows`.
- Jump to previous / next edit point (`↑` / `↓`), `Home` / `End`, markers (`M`, click to seek, double-click to rename).
- Loop playback (`Ctrl+L`), timeline zoom-to-fit, playhead auto-follow, track rename.
- Open Recent menu, autosave recovery (File ▸ Recover autosave), unsaved-changes prompts, `Ctrl+I` import.
- Export the current frame as PNG (`Ctrl+Shift+E`).
- Subtitle export (`.srt` / `.vtt`), canvas guides (thirds / safe areas), Center X/Y, track reorder and close-gaps.
- Full English + Bengali UI: previously English-only labels/tooltips are translated to Bengali; first-run language follows the OS locale.
- Unit tests for the editing core (`npm test`, also run in CI) and `docs/MISSING_FEATURES.md` audit.

### Fixed
- Corrupt / missing project files no longer fail silently; saves are atomic.
- New project no longer keeps watching the previous file (MCP edits could overwrite the new project).
- `Ctrl+Z` / `Ctrl+Y` no longer hijack text-field undo; selection resets correctly after undo.
- Changing aspect ratio now remaps keyframed position and clip scale, not just base position.
- Delete / duplicate respect locked tracks; external reloads no longer grow undo history unbounded.

## [1.2.0] - 2026-12-10

### Added
- **Open-Source Public Release** by **Ishraq Ahmed** ([@ARIK-999](https://github.com/ARIK-999)) under the MIT License.
- **Auto Story Maker v2 (`generate_story_video_from_voice_and_script`)**:
  - Pause-aligned word-by-word karaoke subtitles for Bengali (`বাংলা`) and English voiceovers.
  - Preston Blair quantized viseme lip-sync with head nods and secondary motion lag.
  - Zero-overlap Hero Insert Cutaways and Rule-of-Thirds Split Staging.
  - Automatic 18-cue Foley SFX matching, ambient Weather FX (`Rain`, `Fireflies`, `Dust motes`, `Embers`), Story Badge, and fade-to-black outro.
- **24 Rigged 2D Bengali Storybook Characters** including elders, professionals, children/teens, shadow stranger, and `মুনি` the cat.
- **16 Storybook Environments** & **44 Animated 2D Cut-Paper Story Props** with custom bottom label pills and inner text.
- **Live MCP Monitor (`http://127.0.0.1:4848`)** with real-time SSE canvas preview and tool activity log (`mcp-live.html`).
- **Live Local Folder Sync** for `SFX/`, `Background Music/`, and `Elements/` with portable `CHITRO_WORKSPACE` support.
- **Hardware GPU Video Encoding** via FFmpeg (`h264_nvenc`, `hevc_nvenc`, `av1_nvenc`) alongside CPU encoders (`libx264`, `libx265`, `libsvtav1`, `prores_ks`, `libvpx-vp9`, `gif`).
