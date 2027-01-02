import { App, useApp, type AppProps } from '../components/App'
import { ProfileAvatar } from '../components/Avatars'
import { ModelOption } from '../components/Cards'
import { Composer, type ComposerStart } from '../components/Composer'
import { Shell } from '../components/Shell'
import type { SidebarStart } from '../components/Sidebar'
import { MODELS, type CopyKey } from '../data/app'
import type { Attachment } from '../data/family'
import { c, col, meta, press, radius, row, text } from '../master/ds'

export interface NewChatProps {
  composer?: ComposerStart
  /** Phone: the drawer with the chats is open. */
  drawerOpen?: boolean
  sidebar?: SidebarStart
}
/** The first screen after picking a person: write, take a suggestion, or pick a model. */
export function NewChat({ device, state, grow, ...props }: NewChatProps & Pick<AppProps, 'device' | 'state' | 'grow'>) {
  return (
    <App device={device} state={state} grow={grow}>
      <NewChatPage {...props} />
    </App>
  )
}

const SUGGESTIONS: [string, CopyKey][] = [
  ['✈️', 'home.s1'],
  ['🍳', 'home.s2'],
  ['🌈', 'home.s3'],
  ['💌', 'home.s4'],
]
function NewChatPage({ composer, drawerOpen, sidebar }: NewChatProps) {
  const { t, wide, state, set, go } = useApp()
  const profile = state.profiles.find((p) => p.id === state.profileId)!
  const models = MODELS.filter((m) => !state.hiddenModelIds.includes(m.id))
  const start = (words: string, attachments: Attachment[] = []) => {
    const id = `new${state.chats.length}`
    set({ chatId: id, chats: [{ id, owner: state.profileId, title: words || attachments[0].name, modelId: state.modelId, group: 'today', messages: [{ id: `${id}-1`, role: 'user', content: words, modelId: state.modelId, status: 'done', attachments }, { id: `${id}-2`, role: 'assistant', content: '', modelId: state.modelId, status: 'streaming' }] }, ...state.chats] })
    go('chat')
  }
  return (
    <Shell bordered={false} drawerOpen={drawerOpen} sidebar={sidebar}>
      <div className="fc-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <div style={col(0, { justifyContent: 'center', width: '100%', maxWidth: 768, minHeight: '100%', margin: '0 auto', padding: `0 16px ${wide ? 64 : 40}px` })} {...meta('new chat')}>
          <div style={col(0, { alignItems: 'center', marginBottom: 24, textAlign: 'center' })}>
            <span style={row(8, { marginBottom: 16, padding: '4px 12px 4px 4px', borderRadius: radius('full'), backgroundColor: c('surface-2'), color: c('muted'), ...text('caption-medium') })} {...meta('profile chip')}>
              <ProfileAvatar profile={profile} size={22} />
              {t('home.chattingAs', { name: profile.name })}
            </span>
            <h1 style={{ textWrap: 'balance', ...text(wide ? 'title-lg' : 'title-md') }}>{t('home.title')}</h1>
            <p style={{ marginTop: 8, textWrap: 'balance', color: c('muted'), ...text('label-regular') }}>{t('home.subtitle')}</p>
          </div>
          <Composer modelId={state.modelId} onModel={(modelId) => set({ modelId })} onSend={start} menuSide="bottom" start={composer} />
          <ul style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : '1fr', gap: 8, marginTop: 16, alignItems: 'start' }}>
            {SUGGESTIONS.map(([emoji, key]) => {
              const look = press('surface', 'surface-2')
              return (
                <li key={key}>
                  <button type="button" aria-label={t(key)} onClick={() => start(t(key))} className={look.className} style={{ ...row(12), width: '100%', minHeight: 48, padding: '12px 16px', borderRadius: radius('large'), border: `1px solid ${c('border')}`, ...text('label-regular'), ...look.style }} {...meta('suggestion')}>
                    <span aria-hidden style={text('heading-dialog')}>{emoji}</span>
                    {t(key)}
                  </button>
                </li>
              )
            })}
          </ul>
          <section style={{ marginTop: 40 }}>
            <div style={row(0, { justifyContent: 'space-between', marginBottom: 12 })}>
              <h2 style={text('label-semibold')}>{t('home.models')}</h2>
              <button type="button" onClick={() => go('explore')} style={{ minHeight: 44, color: c('accent-text'), ...text('caption-medium') }}>
                {t('home.exploreAll')}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${wide ? 3 : 2}, minmax(0, 1fr))`, gap: 8 }}>
              {models.map((m) => (
                <ModelOption key={m.id} model={m} selected={m.id === state.modelId} note={m.id === state.defaultModelId ? t('home.default') : m.tags[0] ? t(`tag.${m.tags[0]}` as CopyKey) : m.via} onClick={() => set({ modelId: m.id })} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </Shell>
  )
}
