import type { CSSProperties, ReactNode } from 'react'
import { c, meta, press, radius, shadow, text } from '../master/ds'
import { Icon, type IconName } from './Icon'

export interface MenuProps {
  /** Where it opens, e.g. { right: 0, top: '100%' }. */
  at?: CSSProperties
  children: ReactNode
}
/** Small action menu, 224px wide. */
export function Menu({ at, children }: MenuProps) {
  return (
    <div role="menu" style={{ position: 'absolute', zIndex: 40, width: 224, padding: 4, borderRadius: radius('medium'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), boxShadow: shadow('menu'), ...at }} {...meta('menu')}>
      {children}
    </div>
  )
}

export interface MenuItemProps {
  icon: IconName
  danger?: boolean
  onClick?: () => void
  children: string
}
export function MenuItem({ icon, danger, onClick, children }: MenuItemProps) {
  const look = press(null, 'surface-2')
  return (
    <button type="button" role="menuitem" onClick={onClick} className={look.className} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px 10px', borderRadius: radius('small'), color: danger ? c('danger') : undefined, ...text('label-regular'), ...look.style }} {...meta('menu item', { icon, danger: !!danger })}>
      <Icon name={icon} size={16} />
      {children}
    </button>
  )
}
