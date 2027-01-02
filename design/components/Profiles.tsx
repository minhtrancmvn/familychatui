import { useState } from 'react'
import type { Lang } from '../data/app'
import type { Profile, ProfileColour } from '../data/family'
import { c, col, meta, press, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { ProfileAvatar } from './Avatars'
import { Button } from './Button'
import { LANGUAGES, Segmented, Toggle } from './Controls'
import { ConfirmDialog, Dialog } from './Dialog'
import { TextField } from './Fields'
import { Icon } from './Icon'

export interface PinPadProps {
  profile: Profile
  /** Defaults to "Enter PIN for {name}". */
  title?: string
  /** Under the avatar, e.g. "Or enter Mai's PIN." */
  hint?: string
  digits?: number
  /** Draw a failed try (canvas). */
  error?: 'wrong' | 'wait'
  /** Says whether the PIN is right. */
  verify?: (pin: string) => boolean
  onDone?: () => void
  onClose?: () => void
}
/** Four dots and a number pad. The fourth digit checks the PIN at once; a wrong one shakes the dots and clears them. */
export function PinPad({ profile, title, hint, digits: start = 0, error: startError, verify, onDone, onClose }: PinPadProps) {
  const { t } = useApp()
  const [digits, setDigits] = useState('0'.repeat(start))
  const [error, setError] = useState(startError)
  const [tries, setTries] = useState(0)
  const type = (key: string) => {
    if (key === 'back') return setDigits(digits.slice(0, -1))
    const next = digits + key
    setError(undefined)
    if (next.length < 4) return setDigits(next)
    if (!verify || verify(next)) return onDone?.()
    setDigits('')
    setError('wrong')
    setTries(tries + 1)
  }
  return (
    <Dialog title={title ?? t('pin.title', { name: profile.name })} onClose={onClose}>
      <div style={col(0, { alignItems: 'center' })} {...meta('pin pad', { state: error ?? (digits ? 'typing' : 'empty') })}>
        <ProfileAvatar profile={profile} size={64} />
        {hint && <p style={{ marginTop: 8, color: c('muted'), ...text('label-regular') }}>{hint}</p>}
        <div key={tries} role="status" aria-label={t('pin.progress', { count: digits.length })} className={tries > 0 ? 'fc-shake' : undefined} data-motion="shake" style={row(16, { marginTop: 20 })}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ width: 14, height: 14, borderRadius: radius('full'), border: `2px solid ${c(i < digits.length ? 'accent' : error ? 'danger' : 'surface-3')}`, backgroundColor: i < digits.length ? c('accent') : undefined }} />
          ))}
        </div>
        <p role="alert" style={{ minHeight: 20, marginTop: 12, color: c('danger'), ...text('label-regular') }}>
          {error && t(error === 'wrong' ? 'pin.wrong' : 'pin.wait', { seconds: 30 })}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 64px)', gap: 12, marginTop: 12 }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'].map((key) => {
            if (!key) return <span key="blank" />
            const look = press('surface-2', 'surface-3')
            return (
              <button key={key} type="button" aria-label={key === 'back' ? t('pin.delete') : key} onClick={() => type(key)} className={look.className} style={{ display: 'grid', placeItems: 'center', width: 64, height: 64, borderRadius: radius('full'), ...text('key'), ...look.style }}>
                {key === 'back' ? <Icon name="delete" /> : key}
              </button>
            )
          })}
        </div>
      </div>
    </Dialog>
  )
}

const EMOJIS = ['🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐧', '🦄', '🐳', '🐙', '🌷', '🌻', '🍀', '⭐', '🚀', '🎮', '🎨', '⚽']
const COLOURS: ProfileColour[] = ['orange', 'pink', 'sky', 'green', 'violet', 'yellow', 'red', 'teal']

export interface ProfileEditorProps {
  /** Left out: adding someone. */
  profile?: Profile
  /** The admin may delete other people's profiles. */
  canDelete?: boolean
  failed?: boolean
  onSave?: (profile: Omit<Profile, 'id' | 'isAdmin'>) => void
  onDelete?: () => void
  onClose?: () => void
}
/** Add or edit a person: name, emoji, colour, language and an optional PIN. */
export function ProfileEditor({ profile, canDelete, failed, onSave, onDelete, onClose }: ProfileEditorProps) {
  const { t, wide, lang: current } = useApp()
  const [name, setName] = useState(profile?.name ?? '')
  const [emoji, setEmoji] = useState(profile?.emoji ?? EMOJIS[0])
  const [color, setColor] = useState<ProfileColour>(profile?.color ?? 'orange')
  const [language, setLanguage] = useState<Lang>(profile?.language ?? current)
  const [pinOn, setPinOn] = useState(!!profile?.hasPin)
  const [pin, setPin] = useState('')
  const [deleting, setDeleting] = useState(false)
  const valid = name.trim().length > 0 && (!pinOn || pin.length === 4 || (!!profile?.hasPin && !pin))
  return (
    <>
      <Dialog title={t(profile ? 'editor.editTitle' : 'editor.addTitle')} onClose={onClose}>
        <div style={col(20)} {...meta('profile editor', { mode: profile ? 'edit' : 'add' })}>
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <ProfileAvatar profile={{ emoji, color }} size={80} />
          </div>
          <TextField label={t('editor.name')} value={name} onChange={setName} placeholder={t('editor.namePlaceholder')} maxLength={20} />
          <div>
            <div style={{ marginBottom: 6, ...text('label-medium') }}>{t('editor.avatar')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${wide ? 10 : 6}, minmax(0, 1fr))`, gap: 4 }}>
              {EMOJIS.map((e) => {
                const on = e === emoji
                const look = press(on ? 'accent-soft' : null, on ? 'accent-soft' : 'surface-2')
                return (
                  <button key={e} type="button" aria-label={e} aria-pressed={on} onClick={() => setEmoji(e)} className={look.className} style={{ display: 'grid', placeItems: 'center', aspectRatio: '1', minHeight: wide ? undefined : 44, borderRadius: radius('small'), boxShadow: on ? `0 0 0 2px ${c('accent')}` : undefined, ...text('key'), ...look.style }}>
                    {e}
                  </button>
                )
              })}
            </div>
            <div style={row(8, { flexWrap: 'wrap', marginTop: 12 })}>
              {COLOURS.map((name) => (
                <button key={name} type="button" aria-label={t('editor.color', { value: name })} aria-pressed={name === color} onClick={() => setColor(name)} style={{ width: wide ? 32 : 44, height: wide ? 32 : 44, borderRadius: radius('full'), backgroundColor: c(`profile-${name}`), boxShadow: name === color ? `0 0 0 2px ${c('surface')}, 0 0 0 4px ${c('text')}` : undefined }} />
              ))}
            </div>
          </div>
          <div style={row(12, { justifyContent: 'space-between', flexWrap: 'wrap' })}>
            <span style={text('label-medium')}>{t('language')}</span>
            <Segmented label={t('language')} value={language} options={LANGUAGES} onChange={(v) => setLanguage(v as Lang)} />
          </div>
          <div style={{ padding: 12, borderRadius: radius('medium'), border: `1px solid ${c('border')}` }}>
            <div style={row(12, { justifyContent: 'space-between' })}>
              <div>
                <div style={text('label-medium')}>{t('editor.pin')}</div>
                <div style={{ color: c('muted'), ...text('caption-regular') }}>{t('editor.pinHelp')}</div>
              </div>
              <Toggle on={pinOn} label={t('editor.pinToggle')} onChange={setPinOn} />
            </div>
            {pinOn && (
              <div style={{ marginTop: 12 }}>
                <TextField pin hideLabel label={t('editor.pin')} value={pin} maxLength={4} placeholder={profile?.hasPin ? '••••' : t('editor.pinPlaceholder')} onChange={(v) => setPin(v.replace(/\D/g, ''))} />
              </div>
            )}
          </div>
          {failed && (
            <p role="alert" style={{ color: c('danger'), ...text('label-regular') }}>
              {t('error.generic')}
            </p>
          )}
          <div style={row(8, { flexWrap: 'wrap', paddingTop: 4 })}>
            {canDelete && (
              <Button variant="ghost" tone="danger" onClick={() => setDeleting(true)}>
                <Icon name="trash-2" size={16} />
                {t('editor.delete')}
              </Button>
            )}
            <div style={{ flex: 1 }} />
            <Button onClick={onClose}>{t('cancel')}</Button>
            <Button variant="primary" disabled={!valid} onClick={() => onSave?.({ name: name.trim(), emoji, color, language, hasPin: pinOn })}>
              {t('editor.save')}
            </Button>
          </div>
        </div>
      </Dialog>
      {deleting && profile && <ConfirmDialog title={t('editor.confirmTitle', { name: profile.name })} body={t('editor.confirmBody')} confirmLabel={t('editor.delete')} onClose={() => setDeleting(false)} onConfirm={onDelete} />}
    </>
  )
}

export interface ShareDialogProps {
  /** A whole chat, or one answer with its question. */
  what: 'chat' | 'answer'
  sentTo?: string[]
  failed?: boolean
  onClose?: () => void
}
/** Gives someone in the family their own copy. Stays open, so it can go to more than one person. */
export function ShareDialog({ what, sentTo = [], failed: startFailed, onClose }: ShareDialogProps) {
  const { t, state, ui } = useApp()
  const [sent, setSent] = useState(sentTo)
  const [failed, setFailed] = useState(startFailed)
  const others = state.profiles.filter((p) => p.id !== state.profileId)
  return (
    <Dialog title={t(what === 'chat' ? 'share.chatTitle' : 'share.answerTitle')} onClose={onClose}>
      <p style={{ color: c('muted'), ...text('label-regular') }}>{t(others.length === 0 ? 'share.nobody' : what === 'chat' ? 'share.chatHelp' : 'share.answerHelp')}</p>
      <ul style={col(4, { marginTop: 12 })} {...meta('share list', { what })}>
        {others.map((p) => {
          const done = sent.includes(p.id)
          const look = press(null, 'surface-2')
          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={done}
                aria-label={p.name}
                onClick={() => {
                  const fails = ui.decide('Share') === 'Fails'
                  setFailed(fails)
                  if (!fails) setSent([...sent, p.id])
                }}
                className={look.className}
                style={{ ...row(12), width: '100%', minHeight: 56, padding: '0 8px', borderRadius: radius('medium'), ...look.style }}
              >
                <ProfileAvatar profile={p} size={36} />
                <span style={{ flex: 1, ...text('lead-medium') }}>{p.name}</span>
                {done && (
                  <span role="status" style={row(4, { color: c('muted'), ...text('label-regular') })}>
                    <Icon name="check" size={16} color={c('accent-text')} />
                    {t('share.sent')}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      {failed && (
        <p role="alert" style={{ marginTop: 12, color: c('danger'), ...text('label-regular') }}>
          {t('error.generic')}
        </p>
      )}
    </Dialog>
  )
}
