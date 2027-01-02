import { createElement } from 'react'
import icons from '../data/icons.json'

export type IconName = keyof typeof icons
export interface IconProps {
  name: IconName
  size?: number
  /** Solid instead of outlined (the Stop square). */
  filled?: boolean
  color?: string
  className?: string
}
/** A lucide icon: 24-unit grid, 2-unit stroke, in the text colour. In the app: `<Menu className="size-5" />` from lucide-react. */
export function Icon({ name, size = 20, filled, color, className }: IconProps) {
  return (
    <svg aria-hidden className={className} width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ color }} data-component="icon" data-variant={JSON.stringify({ lucide: name, size })}>
      {(icons[name] as [string, Record<string, string>][]).map(([tag, attributes], i) => createElement(tag, { key: i, ...attributes }))}
    </svg>
  )
}
