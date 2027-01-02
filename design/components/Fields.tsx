import type { ReactNode } from 'react'
import { c, meta, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { Icon } from './Icon'

export interface TextFieldProps {
  label: string
  value: string
  onChange?: (value: string) => void
  type?: 'text' | 'password'
  placeholder?: string
  /** Rule under the field. */
  help?: string
  /** Red border, and the message under the field unless the form shows it elsewhere. */
  error?: string
  /** No visible label: it is read by screen readers only. */
  hideLabel?: boolean
  /** Draw it focused (canvas). */
  focused?: boolean
  maxLength?: number
  /** Digits, centred and spaced out (a new PIN). */
  pin?: boolean
  disabled?: boolean
  trailing?: ReactNode
}
/** Labelled text field, 48px tall, 15px text. Focus turns the border accent; an error turns it danger. */
export function TextField({ label, value, onChange, type = 'text', placeholder, help, error, hideLabel, focused, maxLength, pin, disabled, trailing }: TextFieldProps) {
  return (
    <div {...meta('text field', { state: error !== undefined ? 'error' : focused ? 'focused' : value ? 'filled' : 'default' })}>
      {!hideLabel && <div style={{ marginBottom: 6, ...text('label-medium') }}>{label}</div>}
      <div style={{ position: 'relative' }}>
        <input
          className="fc-field"
          aria-label={label}
          aria-invalid={error !== undefined}
          data-focus={focused}
          type={type}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          inputMode={pin ? 'numeric' : undefined}
          onChange={(e) => onChange?.(e.target.value)}
          style={{ width: '100%', height: 48, padding: trailing ? '0 48px 0 14px' : '0 14px', borderRadius: radius('medium'), backgroundColor: c('surface'), ...text(pin ? 'code-pin' : 'message-regular'), textAlign: pin ? 'center' : undefined }}
        />
        {trailing && <div style={{ position: 'absolute', right: 2, top: 2 }}>{trailing}</div>}
      </div>
      {help && <div style={{ marginTop: 4, color: c('muted'), ...text('caption-regular') }}>{help}</div>}
      {error && (
        <div role="alert" style={{ marginTop: 4, color: c('danger'), ...text('caption-regular') }}>
          {error}
        </div>
      )}
    </div>
  )
}

export interface SearchFieldProps {
  value: string
  placeholder: string
  onChange?: (value: string) => void
  /** sidebar: 36px on desktop, 8px corners. page: 44px, 12px corners. menu: 40px, filled, no border. */
  look?: 'sidebar' | 'page' | 'menu'
  focused?: boolean
}
export function SearchField({ value, placeholder, onChange, look = 'sidebar', focused }: SearchFieldProps) {
  const { wide } = useApp()
  const menu = look === 'menu'
  return (
    <label className={menu ? undefined : 'fc-field'} data-focus={focused} style={row(8, { height: menu ? 40 : look === 'sidebar' && wide ? 36 : 44, flexShrink: 0, padding: look === 'page' ? '0 12px' : '0 10px', borderRadius: radius(look === 'page' ? 'medium' : 'small'), backgroundColor: c(menu ? 'surface-2' : 'surface') })} {...meta('search field', { look, state: value ? 'filled' : 'default' })}>
      <Icon name="search" size={16} color={c('muted')} />
      <input value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange?.(e.target.value)} style={{ flex: 1, ...text('label-regular') }} />
    </label>
  )
}
