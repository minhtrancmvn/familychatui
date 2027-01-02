import { useState } from 'react'
import { App, useApp, type AppProps } from '../components/App'
import { ProfileAvatar } from '../components/Avatars'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { Logo } from '../components/Logo'
import { PinPad, ProfileEditor } from '../components/Profiles'
import { APP_NAME } from '../data/app'
import type { Profile } from '../data/family'
import { c, col, meta, oneLine, radius, row, text } from '../master/ds'

export interface ProfilesProps {
  managing?: boolean
  /** Profile whose PIN is asked. `edit` also takes the admin's PIN. */
  pinFor?: { id: string; purpose: 'enter' | 'edit' | 'add'; digits?: number; error?: 'wrong' | 'wait' }
  /** Profile being edited, or 'new'. */
  editing?: string
}
/** "Who's chatting?": one tile per person, then adding and editing people. */
export function Profiles({ device, state, grow, ...props }: ProfilesProps & Pick<AppProps, 'device' | 'state' | 'grow'>) {
  return (
    <App device={device} state={state} grow={grow}>
      <Picker {...props} />
    </App>
  )
}

const AVATAR = 104
function Picker({ managing: startManaging, pinFor: startPin, editing: startEditing }: ProfilesProps) {
  const { t, wide, state, set, go, ui } = useApp()
  const [managing, setManaging] = useState(!!startManaging)
  const [pinFor, setPinFor] = useState(startPin)
  const [editing, setEditing] = useState(startEditing)
  const [adminOk, setAdminOk] = useState(false)
  const admin = state.profiles.find((p) => p.isAdmin)
  const find = (id?: string) => state.profiles.find((p) => p.id === id)
  const enter = (id: string) => (set({ profileId: id, lang: undefined, modelId: state.defaultModelId }), go('new-chat'))
  const pick = (p: Profile) => {
    if (!managing) return p.hasPin ? setPinFor({ id: p.id, purpose: 'enter' }) : enter(p.id)
    if (adminOk || !p.hasPin) setEditing(p.id)
    else setPinFor({ id: p.id, purpose: 'edit' })
  }
  const edited = find(editing)
  const tile = { borderRadius: '22%', width: AVATAR, height: AVATAR }
  const column = col(12, { alignItems: 'center', width: wide ? 128 : 112 })
  return (
    <>
      <div style={col(0, { flex: 1, alignItems: 'center', justifyContent: 'center', padding: '48px 24px', overflowY: 'auto' })} {...meta('profile picker', { mode: managing ? 'manage' : 'pick', people: state.profiles.length })}>
        <div style={row(8, { marginBottom: 12, color: c('muted'), ...text('label-medium') })}>
          <Logo size={22} />
          {APP_NAME}
        </div>
        <h1 style={{ textAlign: 'center', ...text(wide ? 'title-xl' : 'title-lg') }}>{t(managing ? 'profiles.manageTitle' : 'profiles.title')}</h1>
        {state.profiles.length === 0 && <p style={{ marginTop: 12, textAlign: 'center', color: c('muted'), ...text('label-regular') }}>{t('profiles.empty')}</p>}
        <ul style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: wide ? '32px 40px' : '32px 20px', maxWidth: 1024, marginTop: 40 }}>
          {state.profiles.map((p) => (
            <li key={p.id}>
              <button type="button" aria-label={managing ? t('profiles.edit', { name: p.name }) : p.hasPin ? t('profiles.locked', { name: p.name }) : p.name} onClick={() => pick(p)} style={column} {...meta('profile tile', { locked: p.hasPin, managing })}>
                <span className="fc-avatar" style={{ position: 'relative', ...tile }}>
                  <ProfileAvatar profile={p} size={AVATAR} />
                  {managing && (
                    <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', borderRadius: '22%', backgroundColor: c('photo-scrim'), color: c('photo-text') }}>
                      <Icon name="pencil" size={28} />
                    </span>
                  )}
                  {!managing && p.hasPin && (
                    <span style={{ position: 'absolute', right: -6, bottom: -6, display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: radius('full'), border: `2px solid ${c('bg')}`, backgroundColor: c('surface'), color: c('muted') }}>
                      <Icon name="lock" size={14} />
                    </span>
                  )}
                </span>
                <span style={{ maxWidth: '100%', color: c('muted'), ...oneLine, ...text('label-medium') }}>{p.name}</span>
              </button>
            </li>
          ))}
          {state.profiles.length < 8 && (
            <li>
              <button type="button" onClick={() => (adminOk || !admin?.hasPin ? setEditing('new') : setPinFor({ id: admin.id, purpose: 'add' }))} style={{ ...column, color: c('muted') }} {...meta('add profile tile')}>
                <span style={{ display: 'grid', placeItems: 'center', border: `2px dashed ${c('border')}`, ...tile }}>
                  <Icon name="plus" size={36} />
                </span>
                <span style={text('label-medium')}>{t('profiles.add')}</span>
              </button>
            </li>
          )}
        </ul>
        <div style={{ marginTop: 48 }}>
          <Button onClick={() => (setManaging(!managing), setAdminOk(false))}>{t(managing ? 'done' : 'profiles.manage')}</Button>
        </div>
        <button type="button" onClick={() => go('login')} style={{ minHeight: 44, marginTop: 8, padding: '0 12px', color: c('muted'), ...text('caption-regular') }}>
          {t('profiles.logout')}
        </button>
      </div>
      {pinFor && (
        <PinPad
          key={`${pinFor.purpose}-${pinFor.id}`}
          profile={find(pinFor.id)!}
          digits={pinFor.digits}
          error={pinFor.error}
          title={pinFor.purpose === 'add' ? t('pin.adminTitle', { name: find(pinFor.id)!.name }) : undefined}
          hint={pinFor.purpose === 'edit' && admin && pinFor.id !== admin.id ? t('pin.orAdmin', { name: admin.name }) : undefined}
          verify={() => ui.decide('PIN') !== 'Wrong'}
          onClose={() => setPinFor(undefined)}
          onDone={() => {
            setPinFor(undefined)
            if (pinFor.purpose === 'enter') return enter(pinFor.id)
            if (pinFor.purpose === 'add' || pinFor.id === admin?.id) setAdminOk(true)
            setEditing(pinFor.purpose === 'add' ? 'new' : pinFor.id)
          }}
        />
      )}
      {editing && (
        <ProfileEditor
          key={editing}
          profile={edited}
          canDelete={!!edited && !edited.isAdmin && (adminOk || !ui.live)}
          onClose={() => setEditing(undefined)}
          onSave={(data) => {
            set({ profiles: edited ? state.profiles.map((p) => (p.id === edited.id ? { ...p, ...data } : p)) : [...state.profiles, { ...data, id: `p${state.profiles.length}`, isAdmin: state.profiles.length === 0 }] })
            setEditing(undefined)
          }}
          onDelete={() => {
            set({ profiles: state.profiles.filter((p) => p.id !== editing) })
            setEditing(undefined)
          }}
        />
      )}
    </>
  )
}
