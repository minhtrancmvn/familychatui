import { c, meta, press, radius, shadow, text, transition } from '../master/ds'
import { useApp } from './App'

export interface ToggleProps {
  on: boolean
  label: string
  disabled?: boolean
  onChange?: (on: boolean) => void
}
/** Switch, 44 by 24. The app pads its tap area to 44px without changing the look. */
export function Toggle({ on, label, disabled, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!on)}
      style={{ position: 'relative', width: 44, height: 24, flexShrink: 0, borderRadius: radius('full'), backgroundColor: c(on ? 'accent' : 'surface-3'), opacity: disabled ? 0.4 : 1, transition: transition('toggle', 'background-color') }}
      data-motion="toggle"
      {...meta('toggle', { on, disabled: !!disabled })}
    >
      <span style={{ position: 'absolute', top: 2, left: 0, width: 20, height: 20, borderRadius: radius('full'), backgroundColor: c('accent-fg'), boxShadow: shadow('small'), transform: `translateX(${on ? 22 : 2}px)`, transition: transition('toggle', 'transform') }} />
    </button>
  )
}

export interface SegmentedProps {
  value: string
  options: readonly { value: string; label: string }[]
  label: string
  onChange?: (value: string) => void
}
/** One choice of a few: theme, language, period, preview or source. Options are 40px tall on phones, 32 on desktop. */
export function Segmented({ value, options, label, onChange }: SegmentedProps) {
  const { wide } = useApp()
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'inline-flex', padding: 4, borderRadius: radius('medium'), backgroundColor: c('surface-2') }} {...meta('segmented', { value, options: options.length })}>
      {options.map((o) => {
        const on = o.value === value
        const look = press(on ? 'surface' : null, on ? 'surface' : 'surface-2')
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange?.(o.value)} className={look.className} style={{ height: wide ? 32 : 40, padding: '0 14px', borderRadius: radius('small'), whiteSpace: 'nowrap', color: c(on ? 'text' : 'muted'), boxShadow: on ? shadow('small') : undefined, ...text('label-medium'), ...look.style }}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
] as const

export interface SpinnerProps {
  size?: number
}
/** Loading: a 2px ring, accent at the top, one turn a second. */
export function Spinner({ size = 28 }: SpinnerProps) {
  return <span className="fc-spin" data-motion="spin" style={{ display: 'block', width: size, height: size, borderRadius: radius('full'), border: `2px solid ${c('surface-3')}`, borderTopColor: c('accent') }} {...meta('spinner', { size })} />
}
