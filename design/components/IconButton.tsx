import type { CSSProperties } from 'react'
import { c, meta, press, radius } from '../master/ds'
import { useApp } from './App'
import { Icon, type IconName } from './Icon'

export interface IconButtonProps {
  icon: IconName
  /** Read by screen readers and shown as the tooltip. */
  label: string
  iconSize?: number
  /** Round, as in the composer. */
  round?: boolean
  /** Filled: accent (Send, finish speaking), text (Stop). */
  fill?: 'accent' | 'text'
  filledIcon?: boolean
  disabled?: boolean
  /** 44px on desktop too. */
  large?: boolean
  onClick?: () => void
  style?: CSSProperties
}
/** Icon-only button: 44px on phones, 36px on desktop. */
export function IconButton({ icon, label, iconSize = 20, round, fill, filledIcon, disabled, large, onClick, style }: IconButtonProps) {
  const { wide } = useApp()
  const size = wide && !large ? 36 : 44
  const off = fill && disabled
  const look = press(off ? 'surface-3' : (fill ?? null), fill === 'accent' ? 'accent-hover' : fill === 'text' ? 'text' : 'surface-2')
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={look.className}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, flexShrink: 0, borderRadius: radius(round || fill ? 'full' : 'small'), color: off ? c('muted') : fill === 'accent' ? c('accent-fg') : fill === 'text' ? c('bg') : c('muted'), opacity: disabled && !fill ? 0.4 : 1, ...look.style, ...style }}
      {...meta('icon button', { icon, fill: fill ?? 'none', disabled: !!disabled })}
    >
      <Icon name={icon} size={iconSize} filled={filledIcon} />
    </button>
  )
}
