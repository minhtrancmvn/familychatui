import { c, meta } from '../master/ds'

export interface LogoProps {
  size?: number
}
/** The app icon: a white house-shaped speech bubble with three typing dots on the accent orange. No letters. */
export function Logo({ size = 32 }: LogoProps) {
  return (
    <svg aria-hidden viewBox="0 0 1024 1024" width={size} height={size} {...meta('logo', { size })}>
      <rect width="1024" height="1024" rx="232" fill={c('accent')} />
      <path d="M512 195L800 435V725H450L292 845L330 725H224V435Z" fill={c('accent-fg')} stroke={c('accent-fg')} strokeWidth="56" strokeLinejoin="round" />
      {[392, 512, 632].map((cx) => (
        <circle key={cx} cx={cx} cy="565" r="46" fill={c('accent')} />
      ))}
    </svg>
  )
}
