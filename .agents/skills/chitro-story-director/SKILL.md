---
name: chitro-story-director
description: >-
  Direct, animate, and render 2D cut-paper Bengali or English story videos from a voiceover file and script using Chitro Studio's MCP server (`chitro-studio`). Use whenever the user provides a voice audio file + story script, asks to make a story reel/video (সিঁড়ি / নানু / মুনি style), or asks to edit/render a `.chitro` project.
---

# Chitro Studio Story Director

Use the connected **`chitro-studio`** MCP server to build and render animated 2D cut-paper Bengali/English story videos directly from any voiceover file + script:

1. Run `list_presets` & `list_library_assets` to see all **24 characters**, **16 environments**, **44 animated story props**, **55 animation presets**, and local synced **`SFX/`**, **`Background Music/`**, **`Elements/`**.
2. Call `generate_story_video_from_voice_and_script` with `storyTitle`, `authorName`, `voicePath`, `script`, `aspect` (`9:16` / `16:9`), `fps: 60`, and `filePath`.
3. Optionally refine beats via `add_prop_clip` (with custom bottom `label` pills & `customText`), `add_character_clip`, `add_environment_clip`, `update_clip`, and `set_keyframe`.
4. Render at ~50+ fps via `render_video` (`encoder: "h264_nvenc"`, `quality: "high"`).
