import { useState } from 'react'
import { App, useApp, type AppProps } from '../components/App'
import { Button } from '../components/Button'
import { LANGUAGES, Segmented } from '../components/Controls'
import { IconButton } from '../components/IconButton'
import { Logo } from '../components/Logo'
import { APP_NAME, type CopyKey, type Lang } from '../data/app'
import { c, col, meta, radius, shadow, text } from '../master/ds'

export interface LoginProps {
  password?: string
  /** Show what was typed. */
  shown?: boolean
  error?: 'wrong' | 'wait' | 'captcha' | 'captchaLoad'
  focused?: boolean
}
/** One shared family password unlocks the app on this device. */
export function Login({ device, state, ...props }: LoginProps & Pick<AppProps, 'device' | 'state'>) {
  return (
    <App device={device} state={state} style={{ background: `linear-gradient(to bottom, ${c('accent-soft')}, ${c('bg')})` }}>
      <LoginForm {...props} />
    </App>
  )
}

function LoginForm({ password: start = '', shown, error: startError, focused }: LoginProps) {
  const { t, lang, set, go, ui } = useApp()
  const [password, setPassword] = useState(start)
  const [show, setShow] = useState(!!shown)
  const [error, setError] = useState(startError)
  const submit = () => {
    const outcome = ui.decide('Password')
    if (outcome === 'Wrong') return setError('wrong'), setPassword('')
    if (outcome === 'Too many tries') return setError('wait'), setPassword('')
    if (outcome === 'Security check fails') return setError('captcha')
    go('profiles')
  }
  const link = { textDecoration: 'underline', textUnderlineOffset: 2 }
  const [before, rest] = t('login.recaptcha', { privacy: '|', terms: '|' }).split('|')
  const after = t('login.recaptcha', { privacy: '|', terms: '|' }).split('|')[2]
  return (
    <div style={col(0, { flex: 1, padding: 16 })} {...meta('login')}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Segmented label={t('language')} value={lang} options={LANGUAGES} onChange={(v) => set({ lang: v as Lang })} />
      </div>
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '32px 0' }}>
        <div style={{ width: '100%', maxWidth: 384 }}>
          <div style={col(0, { alignItems: 'center', marginBottom: 32, textAlign: 'center' })}>
            <Logo size={56} />
            <h1 style={{ marginTop: 16, ...text('title-md') }}>{APP_NAME}</h1>
            <p style={{ marginTop: 4, color: c('muted'), ...text('label-regular') }}>{t('login.subtitle')}</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (password) submit()
            }}
            style={{ padding: 20, borderRadius: radius('large'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), boxShadow: shadow('small') }}
            {...meta('login card', { state: error ?? (password ? 'filled' : 'default') })}
          >
            <div style={{ marginBottom: 6, ...text('label-medium') }}>{t('login.label')}</div>
            <div style={{ position: 'relative' }}>
              <input className="fc-field" type={show ? 'text' : 'password'} autoComplete="current-password" aria-label={t('login.label')} aria-invalid={!!error} data-focus={focused} value={password} onChange={(e) => (setPassword(e.target.value), setError(undefined))} style={{ width: '100%', height: 48, padding: '0 48px 0 14px', borderRadius: radius('medium'), backgroundColor: c('surface'), ...text('message-regular') }} />
              <span style={{ position: 'absolute', right: 2, top: 2 }}>
                <IconButton large icon={show ? 'eye-off' : 'eye'} iconSize={16} label={t(show ? 'login.hide' : 'login.show')} onClick={() => setShow(!show)} />
              </span>
            </div>
            {error && (
              <p role="alert" style={{ marginTop: 8, color: c('danger'), ...text('label-regular') }}>
                {t(`login.${error}` as CopyKey, { seconds: 30 })}
              </p>
            )}
            <div style={{ marginTop: 16 }}>
              <Button submit variant="primary" size="lg" block disabled={!password}>
                {t('login.submit')}
              </Button>
            </div>
            <p style={{ marginTop: 12, textAlign: 'center', color: c('muted'), ...text('caption-regular') }}>{t('login.remember')}</p>
          </form>
          <p style={{ marginTop: 24, textAlign: 'center', color: c('muted'), ...text('caption-regular') }} {...meta('recaptcha notice')}>
            {before}
            <span style={link}>{t('login.recaptchaPrivacy')}</span>
            {rest}
            <span style={link}>{t('login.recaptchaTerms')}</span>
            {after}
          </p>
        </div>
      </div>
    </div>
  )
}
