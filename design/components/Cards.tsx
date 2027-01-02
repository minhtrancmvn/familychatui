import type { ReactNode } from 'react'
import type { Model } from '../data/app'
import type { CopyKey } from '../data/app'
import { c, col, meta, oneLine, press, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { ModelAvatar } from './Avatars'
import { Button } from './Button'
import { Icon } from './Icon'

export interface SectionProps {
  title: string
  help?: string
  children?: ReactNode
}
/** A card of the Settings page. */
export function Section({ title, help, children }: SectionProps) {
  const { wide } = useApp()
  return (
    <section style={{ padding: wide ? 20 : 16, borderRadius: radius('large'), border: `1px solid ${c('border')}`, backgroundColor: c('surface') }} {...meta('section')}>
      <h2 style={text('heading-section')}>{title}</h2>
      {help && <p style={{ marginTop: 4, color: c('muted'), ...text('label-regular') }}>{help}</p>}
      {children && <div style={{ marginTop: 16 }}>{children}</div>}
    </section>
  )
}

export interface ModelOptionProps {
  model: Model
  selected?: boolean
  /** Small line under the name. */
  note: string
  /** Settings shows a check mark on the chosen one. */
  check?: boolean
  onClick?: () => void
}
/** A model to choose: orange border and tint when it is the one. */
export function ModelOption({ model, selected, note, check, onClick }: ModelOptionProps) {
  const look = press(selected ? 'accent-soft' : 'surface', selected ? 'accent-soft' : 'surface-2')
  return (
    <button type="button" aria-pressed={!!selected} aria-label={model.name} onClick={onClick} className={look.className} style={{ ...row(10), width: '100%', minWidth: 0, minHeight: 56, padding: '10px 12px', borderRadius: radius(check ? 'medium' : 'large'), border: `1px solid ${c(selected ? 'accent' : 'border')}`, ...look.style }} {...meta('model option', { selected: !!selected })}>
      <ModelAvatar model={model} size={32} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', ...oneLine, ...text('label-medium') }}>{model.name}</span>
        <span style={{ display: 'block', color: c('muted'), ...oneLine, ...text('caption-regular') }}>{note}</span>
      </span>
      {check && selected && <Icon name="check" size={16} color={c('accent-text')} />}
    </button>
  )
}

export interface ModelCardProps {
  model: Model
  isDefault?: boolean
  onStart?: () => void
}
/** A model on the Explore page. */
export function ModelCard({ model, isDefault, onStart }: ModelCardProps) {
  const { t, lang } = useApp()
  const chip = { padding: '2px 8px', borderRadius: radius('tail'), ...text('caption-regular') }
  return (
    <div style={col(0, { height: '100%', padding: 16, borderRadius: radius('large'), border: `1px solid ${c('border')}`, backgroundColor: c('surface') })} {...meta('model card', { default: !!isDefault })}>
      <div style={row(12)}>
        <ModelAvatar model={model} size={44} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={row(8)}>
            <span style={{ ...oneLine, ...text('heading-section') }}>{model.name}</span>
            {isDefault && <span style={{ flexShrink: 0, padding: '2px 8px', borderRadius: radius('full'), backgroundColor: c('accent-soft'), color: c('accent-text'), ...text('caption-medium') }}>{t('home.default')}</span>}
          </div>
          <div style={{ color: c('muted'), ...oneLine, ...text('caption-regular') }}>{t('explore.via', { source: model.via })}</div>
        </div>
      </div>
      <p style={{ flex: 1, marginTop: 12, ...text('label-regular') }}>{model.description[lang]}</p>
      <div style={row(8, { justifyContent: 'space-between', marginTop: 12 })}>
        <div style={row(4, { flexWrap: 'wrap' })}>
          {model.search && (
            <span style={{ ...row(4), ...chip, backgroundColor: c('accent-soft'), color: c('accent-text') }}>
              <Icon name="globe" size={12} />
              {t('search.badge')}
            </span>
          )}
          {model.tags.map((tag) => (
            <span key={tag} style={{ ...chip, backgroundColor: c('surface-2'), color: c('muted') }}>
              {t(`tag.${tag}` as CopyKey)}
            </span>
          ))}
        </div>
        <Button variant="primary" onClick={onStart} label={`${t('explore.start')}: ${model.name}`}>
          {t('explore.start')}
        </Button>
      </div>
    </div>
  )
}
