import { useState } from 'react'
import { App, useApp, type AppProps } from '../components/App'
import { ModelCard } from '../components/Cards'
import { SearchField } from '../components/Fields'
import { Icon } from '../components/Icon'
import { Shell } from '../components/Shell'
import { MODELS, type CopyKey } from '../data/app'
import { c, meta, press, radius, text } from '../master/ds'

export interface ExploreProps {
  query?: string
  tag?: string
}
/** Every model the family can see, with what it is good at. */
export function Explore({ device, state, grow, ...props }: ExploreProps & Pick<AppProps, 'device' | 'state' | 'grow'>) {
  return (
    <App device={device} state={state} grow={grow}>
      <ExplorePage {...props} />
    </App>
  )
}

const TAGS = ['Auto', 'Fast', 'Reasoning', 'Vision', 'Long context', 'Image']
function ExplorePage({ query: startQuery = '', tag: startTag }: ExploreProps) {
  const { t, wide, lang, state, set, go } = useApp()
  const [query, setQuery] = useState(startQuery)
  const [tag, setTag] = useState<string | undefined>(startTag)
  const visible = MODELS.filter((m) => !state.hiddenModelIds.includes(m.id))
  const q = query.trim().toLowerCase()
  const list = visible.filter((m) => (!tag || m.tags.includes(tag)) && (!q || `${m.name} ${m.description[lang]} ${m.via}`.toLowerCase().includes(q)))
  const isAdmin = !!state.profiles.find((p) => p.id === state.profileId)?.isAdmin
  return (
    <Shell current="explore" title={<h1 style={{ paddingLeft: wide ? 0 : 4, ...text('heading-section') }}>{t('explore.title')}</h1>}>
      <div className="fc-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <div style={{ maxWidth: 896, margin: '0 auto', padding: '24px 16px' }} {...meta('explore', { results: list.length })}>
          <p style={{ color: c('muted'), ...text('label-regular') }}>{t('explore.intro')}</p>
          <p style={{ display: 'flex', gap: 6, marginTop: 4, color: c('muted'), ...text('label-regular') }}>
            <span style={{ marginTop: 2 }}>
              <Icon name="globe" size={16} />
            </span>
            {t('explore.searchNote')}
          </p>
          <div style={{ marginTop: 16 }}>
            <SearchField look="page" value={query} onChange={setQuery} placeholder={t('models.search')} focused={!!startQuery} />
          </div>
          <div className="fc-scroll" style={{ display: 'flex', gap: 8, margin: '12px -16px 0', padding: '0 16px 4px', overflowX: 'auto' }}>
            {[undefined, ...TAGS.filter((x) => visible.some((m) => m.tags.includes(x)))].map((x) => {
              const on = x === tag
              const look = press(on ? 'accent-soft' : null, on ? 'accent-soft' : 'surface-2')
              return (
                <button key={x ?? 'all'} type="button" aria-pressed={on} onClick={() => setTag(x)} className={look.className} style={{ flexShrink: 0, height: wide ? 36 : 44, padding: '0 16px', borderRadius: radius('full'), border: `1px solid ${c(on ? 'accent' : 'border')}`, color: on ? c('accent-text') : undefined, ...text('label-medium'), ...look.style }} {...meta('filter chip', { on })}>
                  {x ? t(`tag.${x}` as CopyKey) : t('explore.all')}
                </button>
              )
            })}
          </div>
          <ul style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : 'minmax(0, 1fr)', gap: 12, marginTop: 20 }}>
            {list.map((m) => (
              <li key={m.id}>
                <ModelCard model={m} isDefault={m.id === state.defaultModelId} onStart={() => (set({ modelId: m.id }), go('new-chat'))} />
              </li>
            ))}
          </ul>
          {list.length === 0 && <p style={{ padding: '40px 0', textAlign: 'center', color: c('muted'), ...text('label-regular') }}>{t('models.noMatch')}</p>}
          {isAdmin && visible.length < MODELS.length && (
            <p style={{ marginTop: 24, textAlign: 'center' }}>
              <button type="button" onClick={() => go('settings')} style={{ color: c('muted'), ...text('caption-regular') }}>
                {t('explore.hiddenNote')}
              </button>
            </p>
          )}
        </div>
      </div>
    </Shell>
  )
}
