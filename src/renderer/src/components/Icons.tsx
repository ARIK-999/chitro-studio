import type { ReactElement } from 'react'

const P = (d: string | ReactElement) => (props: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {typeof d === 'string' ? <path d={d} /> : d}
  </svg>
)

export const I = {
  loop: P('M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3'),
  play: P(<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none" />),
  pause: P(<g fill="currentColor" stroke="none"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></g>),
  skipBack: P('M18 6l-8 6 8 6V6zM6 6v12'),
  skipFwd: P('M6 6l8 6-8 6V6zM18 6v12'),
  stepBack: P('M15 6l-6 6 6 6'),
  stepFwd: P('M9 6l6 6-6 6'),
  character: P(<g><circle cx="12" cy="7" r="3.5" /><path d="M5 21v-2a7 7 0 0114 0v2" /></g>),
  env: P(<g><path d="M3 19l6-8 4 5 3-4 5 7z" /><circle cx="17" cy="6" r="2" /></g>),
  sfx: P(<g><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" /></g>),
  music: P(<g><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></g>),
  shapes: P(<g><rect x="3.5" y="3.5" width="8" height="8" rx="1" /><circle cx="17" cy="17" r="4" /><path d="M17 3l4 7h-8z" /></g>),
  text: P('M5 6V4h14v2M12 4v16M9 20h6'),
  folder: P('M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z'),
  scissors: P(<g><circle cx="6" cy="6" r="2.5" /><circle cx="6" cy="18" r="2.5" /><path d="M8 7.5L20 18M8 16.5L20 6" /></g>),
  trash: P('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'),
  copy: P(<g><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3" /></g>),
  undo: P('M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3'),
  redo: P('M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3'),
  eye: P(<g><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></g>),
  eyeOff: P('M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4.2M6.6 6.6A17 17 0 002 12s3.5 7 10 7a9.7 9.7 0 005.4-1.6'),
  volume: P('M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11'),
  mute: P('M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6'),
  lock: P(<g><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></g>),
  unlock: P(<g><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 017.5-2" /></g>),
  plus: P('M12 5v14M5 12h14'),
  minus: P('M5 12h14'),
  magnet: P('M6 3v8a6 6 0 0012 0V3M6 7h4M14 7h4'),
  diamond: P(<path d="M12 3l9 9-9 9-9-9z" />),
  diamondFill: P(<path d="M12 3l9 9-9 9-9-9z" fill="currentColor" />),
  download: P('M12 4v11M7 10l5 5 5-5M5 20h14'),
  zoomIn: P(<g><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M11 8v6M8 11h6" /></g>),
  zoomOut: P(<g><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M8 11h6" /></g>),
  fit: P('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
  marker: P('M6 3h12v14l-6 4-6-4z'),
  upload: P('M12 20V9M7 14l5-5 5 5M5 4h14'),
  search: P(<g><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></g>),
  rect: P(<rect x="4" y="6" width="16" height="12" rx="1" />),
  circle: P(<circle cx="12" cy="12" r="8" />),
  line: P('M4 12h16'),
  close: P('M6 6l12 12M18 6L6 18')
}
