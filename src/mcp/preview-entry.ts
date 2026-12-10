import {
  CHARACTER_RIGS,
  ENVIRONMENT_DEFS,
  STORY_PROPS,
  normalizeProject,
  projectDuration,
  renderFrame
} from '../core/index'

;(globalThis as unknown as { ChitroPreviewEngine: unknown }).ChitroPreviewEngine = {
  CHARACTER_RIGS,
  ENVIRONMENT_DEFS,
  STORY_PROPS,
  normalizeProject,
  projectDuration,
  renderFrame
}
