import { useState } from 'react'
import { App, useApp, type AppProps } from '../components/App'
import { ModelAvatar, ProfileAvatar } from '../components/Avatars'
import { Button } from '../components/Button'
import { ModelOption, Section } from '../components/Cards'
import { LANGUAGES, Segmented, Toggle } from '../components/Controls'
import { ConfirmDialog } from '../components/Dialog'
import { TextField } from '../components/Fields'
import { Icon } from '../components/Icon'
import { ProfileEditor } from '../components/Profiles'
import { Shell } from '../components/Shell'
import { Usage, type UsageProps } from '../components/Usage'
import { APP_NAME, APP_VERSION, MODELS, RETENTION_DAYS, type CopyKey, type Lang } from '../data/app'
import { chatsOf } from '../data/family'
import { c, col, meta, oneLine, radius, row, text } from '../master/ds'

export interface SettingsProps {
  usage?: UsageProps['state']
  /** Values of the password form, and what came back. */
  password?: { current?: string; next?: string; confirm?: string; result?: 'changed' | 'wrongCurrent' | 'same' | 'tooShort' }
  about?: { text: string; state?: 'saved' | 'failed' }
  history?: { choice: '7' | '30' | 'all'; deleted?: number }
  dialog?: 'edit profile' | 'delete chats' | 'log out'
  /** Show only these cards, for a frame about one of them (canvas). */
  only?: Card[]
}
type Card = 'family' | 'default' | 'visible' | 'usage' | 'appearance' | 'chat' | 'profile' | 'about' | 'password' | 'history' | 'device'
/** Family settings (admin), then this person's and this device's. */
export function Settings({ device, state, grow, ...props }: SettingsProps & Pick<AppProps, 'device' | 'state' | 'grow'>) {
  return (
    <App device={device} state={state} grow={grow}>
      <SettingsPage {...props} />
    </App>
  )
}

function Result({ ok, children }: { ok: boolean; children: string }) {
  return (
    <p role={ok ? 'status' : 'alert'} style={{ display: 'flex', gap: 6, color: ok ? undefined : c('danger'), ...text('label-regular') }} {...meta('result', { ok })}>
      {ok && (
        <span style={{ marginTop: 2 }}>
          <Icon name="check" size={16} color={c('accent-text')} />
        </span>
      )}
      {children}
    </p>
  )
}

function SettingsPage(p: SettingsProps) {
  const { t, wide, lang, state, set, go, ui } = useApp()
  const profile = state.profiles.find((x) => x.id === state.profileId)!
  const admin = state.profiles.find((x) => x.isAdmin)
  const visible = MODELS.filter((m) => !state.hiddenModelIds.includes(m.id))
  const [dialog, setDialog] = useState(p.dialog)
  const [pw, setPw] = useState({ current: p.password?.current ?? '', next: p.password?.next ?? '', confirm: p.password?.confirm ?? '' })
  const [pwResult, setPwResult] = useState(p.password?.result)
  const [about, setAbout] = useState(p.about?.text ?? state.about)
  const [aboutState, setAboutState] = useState(p.about?.state)
  const [choice, setChoice] = useState(p.history?.choice ?? '30')
  const [deleted, setDeleted] = useState(p.history?.deleted)
  const mismatch = pw.confirm.length > 0 && pw.next !== pw.confirm
  const pwValid = pw.current.length > 0 && pw.next.trim().length >= 8 && pw.next === pw.confirm
  const older = chatsOf(state).filter((x) => !x.pinned && (choice === 'all' || (choice === '7' ? x.group === 'month' : x.group === 'older')))
  const typePw = (patch: Partial<typeof pw>) => (setPw({ ...pw, ...patch }), setPwResult(undefined))
  const show = (card: Card) => !p.only || p.only.includes(card)
  return (
    <>
      <Shell current="settings" title={<h1 style={{ paddingLeft: wide ? 0 : 4, ...text('heading-section') }}>{t('settings.title')}</h1>}>
        <div className="fc-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          <div style={col(16, { maxWidth: 672, margin: '0 auto', padding: '24px 16px' })} {...meta('settings', { admin: profile.isAdmin })}>
            {!profile.isAdmin && show('family') && <Section title={t('settings.family')} help={t('admin.managedBy', { name: admin?.name ?? '' })} />}
            {profile.isAdmin && show('default') && (
              <Section title={t('settings.defaultModel')} help={t('settings.defaultModelHelp')}>
                <div style={{ display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : 'minmax(0, 1fr)', gap: 8 }}>
                  {visible.map((m) => (
                    <ModelOption key={m.id} check model={m} note={m.description[lang]} selected={m.id === state.defaultModelId} onClick={() => set({ defaultModelId: m.id })} />
                  ))}
                </div>
              </Section>
            )}
            {profile.isAdmin && show('visible') && (
              <Section title={t('settings.visible')} help={t('settings.visibleHelp')}>
                <ul>
                  {MODELS.map((m, i) => {
                    const hidden = state.hiddenModelIds.includes(m.id)
                    return (
                      <li key={m.id} style={row(12, { minHeight: 56, padding: '8px 0', borderTop: i ? `1px solid ${c('border')}` : undefined })} {...meta('model row', { visible: !hidden })}>
                        <ModelAvatar model={m} size={30} />
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: 'block', ...oneLine, ...text('label-medium') }}>{m.name}</span>
                          <span style={{ display: 'block', color: c('muted'), ...oneLine, ...text('code-id') }}>{m.id}</span>
                        </span>
                        <Toggle label={t('settings.show', { name: m.name })} on={!hidden} disabled={m.id === state.defaultModelId || (!hidden && visible.length <= 1)} onChange={(on) => set({ hiddenModelIds: on ? state.hiddenModelIds.filter((x) => x !== m.id) : [...state.hiddenModelIds, m.id] })} />
                      </li>
                    )
                  })}
                </ul>
              </Section>
            )}
            {profile.isAdmin && show('usage') && (
              <Section title={t('usage.title')} help={t('usage.help', { days: RETENTION_DAYS })}>
                <Usage state={p.usage} />
              </Section>
            )}
            {show('appearance') && (
              <Section title={t('settings.appearance')}>
                <Segmented label={t('settings.appearance')} value={state.theme} onChange={(theme) => set({ theme: theme as typeof state.theme })} options={(['system', 'light', 'dark'] as const).map((value) => ({ value, label: t(`settings.theme.${value}`) }))} />
              </Section>
            )}
            {show('chat') && (
              <Section title={t('settings.chat')}>
                <div style={row(16, { justifyContent: 'space-between' })}>
                  <div>
                    <div style={text('label-medium')}>{t('settings.enter')}</div>
                    <div style={{ color: c('muted'), ...text('caption-regular') }}>{t('settings.enterHelp')}</div>
                  </div>
                  <Toggle label={t('settings.enter')} on={state.enterToSend} onChange={(enterToSend) => set({ enterToSend })} />
                </div>
              </Section>
            )}
            {show('profile') && (
              <Section title={t('settings.profile')}>
                <div style={row(12, { flexWrap: 'wrap' })}>
                  <ProfileAvatar profile={profile} size={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ ...oneLine, ...text('lead-medium') }}>{profile.name}</div>
                    <div style={{ color: c('muted'), ...text('caption-regular') }}>{t(profile.hasPin ? 'settings.pinOn' : 'settings.pinOff')}</div>
                    {profile.isAdmin && !profile.hasPin && <div style={{ marginTop: 4, color: c('danger'), ...text('caption-regular') }}>{t('admin.addPin')}</div>}
                  </div>
                  <Button onClick={() => setDialog('edit profile')}>{t('settings.editProfile')}</Button>
                </div>
                <div style={row(12, { justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 16, paddingTop: 16, borderTop: `1px solid ${c('border')}` })}>
                  <div>
                    <div style={text('label-medium')}>{t('language')}</div>
                    <div style={{ color: c('muted'), ...text('caption-regular') }}>{t('settings.languageHelp')}</div>
                  </div>
                  <Segmented label={t('language')} value={lang} options={LANGUAGES} onChange={(v) => set({ lang: undefined, profiles: state.profiles.map((x) => (x.id === profile.id ? { ...x, language: v as Lang } : x)) })} />
                </div>
              </Section>
            )}
            {show('about') && (
              <Section title={t('about.title')} help={t('about.help')}>
                <textarea className="fc-field" rows={4} value={about} maxLength={1000} aria-label={t('about.title')} placeholder={t('about.placeholder')} onChange={(e) => (setAbout(e.target.value), setAboutState(undefined))} style={{ display: 'block', width: '100%', resize: 'vertical', padding: '12px 14px', borderRadius: radius('medium'), backgroundColor: c('surface'), ...text('message-regular') }} />
                <div style={row(12, { flexWrap: 'wrap', marginTop: 12 })}>
                  <Button variant="primary" disabled={about.trim() === state.about} onClick={() => (set({ about: about.trim() }), setAboutState('saved'))}>{t('about.save')}</Button>
                  {aboutState === 'saved' && <Result ok>{t('about.saved')}</Result>}
                  {aboutState === 'failed' && <Result ok={false}>{t('error.generic')}</Result>}
                </div>
              </Section>
            )}
            {profile.isAdmin && show('password') && (
              <Section title={t('password.title')} help={t('password.help')}>
                <div style={col(12)}>
                  <TextField type="password" label={t('password.current')} value={pw.current} onChange={(current) => typePw({ current })} />
                  <TextField type="password" label={t('password.new')} value={pw.next} help={t('password.rule')} onChange={(next) => typePw({ next })} />
                  <TextField type="password" label={t('password.confirm')} value={pw.confirm} error={mismatch ? t('password.mismatch') : undefined} onChange={(confirm) => typePw({ confirm })} />
                  {pwResult && <Result ok={pwResult === 'changed'}>{t(`password.${pwResult}` as CopyKey)}</Result>}
                  <div>
                    <Button
                      variant="primary"
                      disabled={!pwValid}
                      onClick={() => {
                        if (ui.decide('Change password') === 'Current one is wrong') return setPwResult('wrongCurrent')
                        setPw({ current: '', next: '', confirm: '' })
                        setPwResult('changed')
                      }}
                    >
                      {t('password.submit')}
                    </Button>
                  </div>
                </div>
              </Section>
            )}
            {show('history') && (
              <Section title={t('history.title')} help={t('history.help', { days: RETENTION_DAYS })}>
                <div style={col(12)}>
                  <div style={row(12, { flexWrap: 'wrap', alignItems: 'flex-end' })}>
                    <label>
                      <span style={{ display: 'block', marginBottom: 6, ...text('label-medium') }}>{t('history.which')}</span>
                      <select className="fc-field" value={choice} onChange={(e) => (setChoice(e.target.value as typeof choice), setDeleted(undefined))} style={{ height: 44, padding: '0 12px', borderRadius: radius('medium'), backgroundColor: c('surface'), ...text('label-regular') }}>
                        {(['7', '30', 'all'] as const).map((x) => (
                          <option key={x} value={x}>{x === 'all' ? t('history.all') : t('history.older', { n: x })}</option>
                        ))}
                      </select>
                    </label>
                    <Button variant="danger" disabled={older.length === 0} onClick={() => setDialog('delete chats')}>{t('history.delete')}</Button>
                  </div>
                  <p style={{ color: c('muted'), ...text('caption-regular') }}>{older.length === 0 ? t('history.none') : older.length === 1 ? t('history.countOne') : t('history.count', { count: older.length })}</p>
                  {deleted !== undefined && <Result ok>{deleted === 1 ? t('history.deletedOne') : t('history.deleted', { count: deleted })}</Result>}
                </div>
              </Section>
            )}
            {show('device') && (
              <Section title={t('settings.device')} help={t('settings.logoutHelp')}>
                <Button variant="danger" onClick={() => setDialog('log out')}>{t('profiles.logout')}</Button>
              </Section>
            )}
            {!p.only && <p style={{ textAlign: 'center', color: c('muted'), ...text('caption-regular') }}>{APP_NAME} · {t('settings.version', { version: APP_VERSION })}</p>}
          </div>
        </div>
      </Shell>
      {dialog === 'edit profile' && (
        <ProfileEditor profile={profile} onClose={() => setDialog(undefined)} onSave={(data) => (set({ profiles: state.profiles.map((x) => (x.id === profile.id ? { ...x, ...data } : x)) }), setDialog(undefined))} />
      )}
      {dialog === 'delete chats' && (
        <ConfirmDialog
          title={older.length === 1 ? t('history.confirmTitleOne') : t('history.confirmTitle', { count: older.length })}
          body={t('history.confirmBody')}
          confirmLabel={t('history.delete')}
          onClose={() => setDialog(undefined)}
          onConfirm={() => (setDeleted(older.length), set({ chats: state.chats.filter((x) => !older.includes(x)) }), setDialog(undefined))}
        />
      )}
      {dialog === 'log out' && <ConfirmDialog title={t('settings.logoutConfirm')} body={t('settings.logoutBody')} confirmLabel={t('settings.logoutButton')} onClose={() => setDialog(undefined)} onConfirm={() => go('login')} />}
    </>
  )
}
