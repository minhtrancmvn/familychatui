import type { Model } from '../data/app'
import type { Profile } from '../data/family'
import { asset, c, meta, text } from '../master/ds'
import { Icon } from './Icon'

export interface ModelAvatarProps {
  model: Model
  size?: number
}
/** A model's tile: the provider's logo on white, a sparkle on orange for Auto, else initials. Corner: 30% of the size. */
export function ModelAvatar({ model, size = 32 }: ModelAvatarProps) {
  const kind = model.logo ? 'logo' : model.auto ? 'auto' : 'initials'
  const inner = Math.round(size * 0.62)
  return (
    <span
      aria-hidden
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, userSelect: 'none', width: size, height: size, borderRadius: '30%', color: c('accent-fg'), backgroundColor: c(kind === 'logo' ? 'tile-logo' : kind === 'auto' ? 'accent' : 'tile-initials'), boxShadow: kind === 'logo' ? `0 0 0 1px ${c('tile-ring')}` : undefined }}
      {...meta('model avatar', { kind, size })}
    >
      {kind === 'logo' && <img src={asset(model.logo!.replace('/icons/', ''))} alt="" width={inner} height={inner} style={{ objectFit: 'contain' }} />}
      {kind === 'auto' && <Icon name="sparkles" size={size * 0.55} />}
      {kind === 'initials' && <span style={{ ...text('label-semibold'), fontSize: Math.round(size * 0.38) }}>{model.initials}</span>}
    </span>
  )
}

export interface ProfileAvatarProps {
  profile: Pick<Profile, 'emoji' | 'color'>
  size?: number
}
/** A person's tile: their emoji on their colour. Corner: 22% of the size, emoji 52%. */
export function ProfileAvatar({ profile, size = 32 }: ProfileAvatarProps) {
  return (
    <span aria-hidden style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, userSelect: 'none', width: size, height: size, borderRadius: '22%', backgroundColor: c(`profile-${profile.color}`), fontSize: Math.round(size * 0.52), lineHeight: 1 }} {...meta('profile avatar', { size })}>
      {profile.emoji}
    </span>
  )
}
