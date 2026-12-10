# Changelog

All notable changes to **Chitro Studio** are documented in this file.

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
