import type { ReactNode } from 'react'
import { c, meta, press, radius, text } from '../master/ds'
import { useApp } from './App'

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  /** Full width. */
  block?: boolean
  /** Ghost buttons only: text in muted or danger. */
  tone?: 'muted' | 'danger'
  submit?: boolean
  label?: string
  onClick?: () => void
  children: ReactNode
}
/** Text button. 44px tall on phones; 40 (md) or 32 (sm) on desktop; lg is 48 everywhere. */
export function Button({ variant = 'secondary', size = 'md', disabled, block, tone, submit, label, onClick, children }: ButtonProps) {
  const { wide } = useApp()
  const height = size === 'lg' ? 48 : wide ? (size === 'sm' ? 32 : 40) : 44
  const look = {
    primary: press('accent-strong', 'accent-strong-hover', { color: c('accent-fg') }),
    secondary: press('surface', 'surface-2', { border: `1px solid ${c('border')}` }),
    ghost: press(null, 'surface-2', { color: tone ? c(tone) : undefined }),
    danger: press('danger', 'danger', { color: c('accent-fg') }),
  }[variant]
  return (
    <button
      type={submit ? 'submit' : 'button'}
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
      className={look.className}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height, width: block ? '100%' : undefined, flexShrink: 0, padding: `0 ${size === 'lg' ? 20 : size === 'sm' ? 12 : 16}px`, borderRadius: radius('medium'), whiteSpace: 'nowrap', opacity: disabled ? 0.5 : 1, ...text(size === 'lg' ? 'lead-medium' : 'label-medium'), ...look.style }}
      {...meta('button', { variant, size, disabled: !!disabled })}
    >
      {children}
    </button>
  )
}
