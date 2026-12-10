# Chitro Studio — Missing Feature Audit

Result of an audit of v1.2.0. ✅ = shipped in this PR, ⬜ = still open (good first issues / roadmap).

## Project & files
- ✅ Unsaved-changes prompt before New / Open / Recover and on window close
- ✅ Open Recent list (the app stored recent files but never showed them)
- ✅ Crash recovery: autosave copies can be restored from File ▸ Recover autosave (they were written but never readable)
- ✅ Export the current frame as PNG (`Ctrl+Shift+E`)
- ✅ Import shortcut `Ctrl+I` (shown in the menu but not wired up)
- ⬜ Project templates / "New from template"
- ⬜ Package project + media into a single portable folder or zip
- ⬜ Relink missing media dialog

## Timeline editing
- ✅ Copy / Cut / Paste clips (`Ctrl+C/X/V`)
- ✅ Ripple delete (`Shift+Delete`)
- ✅ Trim start/end to playhead (`[` / `]`)
- ✅ Bring forward / send backward inside a track (`Ctrl+]` / `Ctrl+[`)
- ✅ Jump to previous / next clip edge or marker (`↑` / `↓`), `Home` / `End`
- ✅ Nudge selected clip (`Alt+Arrows`, `Shift` = 10 px)
- ✅ Markers: add with `M`, click to seek, double-click to rename, right-click to remove
- ✅ Rename tracks (double-click), confirmation before removing a track that has clips
- ✅ Zoom-to-fit button, timeline auto-follows the playhead during playback
- ✅ Loop playback (`Ctrl+L`)
- ⬜ Multi-select, group move, marquee select
- ✅ Track reorder (▲ / ▼) and "close all gaps" per track
- ✅ Center X / Center Y buttons in Transform
- ⬜ Track reordering by drag
- ⬜ Ripple trim / roll / slip / slide tools
- ⬜ Keyframe graph (curve) editor and copy/paste keyframes
- ⬜ Clip color labels, nested/compound clips

## Preview & playback
- ✅ Loop toggle in the transport bar
- ✅ Safe-area / rule-of-thirds / centre guides overlay (preview toolbar)
- ⬜ Rulers and snap-to-guide on the canvas
- ⬜ Reverse / frame-by-frame scrub audio
- ⬜ Proxy / low-resolution preview for heavy 4K video

## Output
- ⬜ Batch export queue and export presets
- ✅ Subtitle export (`.srt` / `.vtt`) from subtitle or text clips (File menu)
- ⬜ Image-sequence and alpha-channel (transparent) export

## Language
- ✅ English and Bengali are both complete: property labels, tooltips and presets that were English-only now have Bengali text; first run picks the language from the OS locale (Bengali OS → বাংলা, otherwise English); toggle anytime with the BN/EN button
- ⬜ Hindi / Urdu / Arabic dictionaries

## Content
- ⬜ In-app character/prop creator (currently rigs are code-defined)

## Bugs fixed in this PR
| Area | Problem | Fix |
| --- | --- | --- |
| Open / Save | A corrupt or missing `.chitro` threw inside the IPC handler (silent failure) | Errors are caught and shown as a toast; dead recent entries are pruned |
| Save | Non-atomic write could leave a truncated project on crash / disk-full | Write to temp file and rename |
| New project | The old file watcher stayed active, so an MCP edit of the *previous* file replaced the new project | Watcher is dropped on New / Recover |
| Undo | `Ctrl+Z` inside a text field undid the *project* instead of the text | Native text undo is respected in inputs |
| Undo | Selection kept pointing at a clip that no longer existed after undo | Selection is cleared when the clip is gone |
| Aspect change | Only base x/y moved; keyframed positions and clip scale were left in the old canvas size | `resizeProject` remaps base, keyframes and scale |
| Delete / Duplicate | Worked on locked tracks | Locked tracks are respected |
| History | External (MCP) reloads grew the undo stack without a cap | Capped at 200 entries |
