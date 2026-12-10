/// <reference types="vite/client" />
import type { ChitroApi } from '../../preload/index'

declare global {
  interface Window { chitro: ChitroApi }
}
export {}
