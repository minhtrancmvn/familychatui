import { useState, type CSSProperties } from 'react'
import { MODELS } from '../data/app'
import { c, col, meta, oneLine, press, radius, row, shadow, text } from '../master/ds'
import { useApp } from './App'
import { ModelAvatar } from './Avatars'
import { SearchField } from './Fields'
import { Icon } from './Icon'

export interface ModelMenuProps {
  selectedId: string
  /** Defaults to "Choose a model". */
  title?: string
  at?: CSSProperties
  onSelect?: (id: string) => void
}
/** Searchable list of the models the family can see. Opens where there is more room; the list scrolls after 288px. */
export function ModelMenu({ selectedId, title, at, onSelect }: ModelMenuProps) {
  const { t, lang, state, go } = useApp()
  const [query, setQuery] = useState('')
  const models = MODELS.filter((m) => !state.hiddenModelIds.includes(m.id))
  const q = query.trim().toLowerCase()
  const list = q ? models.filter((m) => `${m.name} ${m.description[lang]}`.toLowerCase().includes(q)) : models
  const explore = press(null, 'surface-2')
  return (
    <div role="menu" aria-label={title ?? t('models.choose')} style={col(0, { position: 'absolute', zIndex: 40, width: 320, padding: 6, borderRadius: radius('large'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), boxShadow: shadow('picker'), ...at })} {...meta('model menu', { models: models.length })}>
      <div style={{ padding: '6px 8px 4px', color: c('muted'), ...text('caption-medium') }}>{title ?? t('models.choose')}</div>
      {models.length > 6 && (
        <div style={{ marginBottom: 4 }}>
          <SearchField look="menu" value={query} onChange={setQuery} placeholder={t('models.search')} />
        </div>
      )}
      <ul className="fc-scroll" style={{ maxHeight: 288, overflowY: 'auto' }}>
        {list.map((m) => {
          const look = press(null, 'surface-2')
          return (
            <li key={m.id}>
              <button type="button" role="menuitemradio" aria-checked={m.id === selectedId} aria-label={m.name} onClick={() => onSelect?.(m.id)} className={look.className} style={{ ...row(12), width: '100%', minHeight: 48, padding: 8, borderRadius: radius('small'), ...look.style }}>
                <ModelAvatar model={m} size={30} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={row(6)}>
                    <span style={{ ...oneLine, ...text('label-medium') }}>{m.name}</span>
                    {m.search && <Icon name="globe" size={12} color={c('muted')} />}
                  </span>
                  <span style={{ display: 'block', color: c('muted'), ...oneLine, ...text('caption-regular') }}>{m.description[lang]}</span>
                </span>
                {m.id === selectedId && <Icon name="check" size={16} color={c('accent-text')} />}
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li style={{ padding: '12px 8px', color: c('muted'), ...text('label-regular') }}>{t('models.noMatch')}</li>}
      </ul>
      <button type="button" onClick={() => go('explore')} className={explore.className} style={{ ...row(6, { justifyContent: 'center' }), width: '100%', minHeight: 44, marginTop: 4, borderRadius: radius('small'), color: c('accent-text'), ...text('caption-medium'), ...explore.style }}>
        <Icon name="compass" size={14} />
        {t('models.exploreAll')}
      </button>
    </div>
  )
}
