import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { tr, tx, type DictKey } from '../i18n'

/** Translate an English label at the call site (Bengali when the UI language is bn). */
export function useTx() {
  const lang = useStore((s) => s.lang)
  return (en: string) => tx(lang, en)
}

export function useT() {
  const lang = useStore((s) => s.lang)
  return (k: DictKey) => tr(lang, k)
}

/** Numeric input with drag-to-scrub label. */
export function NumberField(props: {
  value: number
  onChange: (v: number) => void
  label?: string
  step?: number
  min?: number
  max?: number
  precision?: number
  suffix?: string
  /** multiply displayed value (e.g. 100 for percentages) */
  display?: number
}) {
  const { value, onChange, label, step = 1, min = -Infinity, max = Infinity, precision = 1, display = 1 } = props
  const [text, setText] = useState<string | null>(null)
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  const shown = Number.isFinite(value) ? (value * display).toFixed(precision).replace(/\.0+$/, '') : '0'

  const onDown = (e: React.PointerEvent) => {
    const startX = e.clientX
    const start = value
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      const mult = ev.shiftKey ? 10 : ev.altKey ? 0.1 : 1
      onChange(clamp(start + ((ev.clientX - startX) * step * mult) / display))
    }
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
  }
  return (
    <div className="num">
      {label && <label onPointerDown={onDown}>{label}</label>}
      <input
        value={text ?? shown}
        onFocus={(e) => { setText(shown); requestAnimationFrame(() => e.target.select()) }}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text !== null) { const v = parseFloat(text); if (Number.isFinite(v)) onChange(clamp(v / display)) }
          setText(null)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') { setText(null); (e.target as HTMLInputElement).blur() }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            const d = (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1)
            onChange(clamp(value + d / display))
            setText(null)
          }
        }}
      />
      {props.suffix && <span className="unit">{props.suffix}</span>}
    </div>
  )
}

export function ColorField(props: { value: string; onChange: (v: string) => void; allowEmpty?: boolean }) {
  const hex = toHex(props.value)
  return (
    <div className="color">
      <input type="color" value={hex} onChange={(e) => props.onChange(e.target.value)} />
      <input className="input" value={props.value} onChange={(e) => props.onChange(e.target.value)} placeholder={props.allowEmpty ? 'none' : ''} />
    </div>
  )
}

function toHex(c: string): string {
  if (/^#[0-9a-f]{6}$/i.test(c)) return c
  if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map((x) => x + x).join('')
  const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (m) return '#' + [m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('')
  return '#000000'
}

export function Row(props: { label: string; children: ReactNode; extra?: ReactNode }) {
  const x = useTx()
  const label = x(props.label)
  return (
    <div className="row">
      <span className="lbl" title={label}>{label}</span>
      <div className="cell">{props.children}</div>
      <div className="cell" style={{ justifyContent: 'center' }}>{props.extra}</div>
    </div>
  )
}

export function Seg<T extends string>(props: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {props.options.map((o) => (
        <button type="button" key={o.value} className={o.value === props.value ? 'on' : ''} onClick={() => props.onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}

export function useOutsideClick(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOutside() }
    window.addEventListener('mousedown', h)
    return () => window.removeEventListener('mousedown', h)
  }, [onOutside])
  return ref
}

export function fmtTime(t: number, fps: number) {
  const s = Math.max(0, t)
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  const f = Math.floor((s - Math.floor(s)) * fps + 1e-6)
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}:${String(f).padStart(2, '0')}`
}
