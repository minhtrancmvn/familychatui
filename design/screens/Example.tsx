// Example screens: the pattern for a code-first screen. Delete or replace them with the product's real screens.
//   - one component per screen; its props set its state, so the canvas can draw every state and the prototype runs the same code
//   - tokens only: colours c(), type text(), radius radius(), shadows shadow() from master/ds.ts (no raw hex, px radius or font sizes)
//   - useScreen(): go / back to navigate, toast / modal for feedback, decide(key) for outcomes a tester picks in the player (declared as `steps` in prototypes/index.tsx)
import type { CSSProperties, ReactNode } from 'react'
import { useScreen } from '@studio/proto/screen'
import { c, meta, radius, shadow, text } from '../master/ds'

const page: CSSProperties = { boxSizing: 'border-box', width: 390, minHeight: 844, display: 'flex', flexDirection: 'column', gap: 24, padding: '64px 24px 40px', backgroundColor: c('background-50'), color: c('text-normal') }

/** Example button (extract into components/ once a second screen needs it). */
function Button({ label, onClick, outlined }: { label: string; onClick?: () => void; outlined?: boolean }) {
  const style: CSSProperties = { all: 'unset', boxSizing: 'border-box', height: 48, display: 'grid', placeItems: 'center', borderRadius: radius('small'), cursor: 'pointer', ...text('mobile-body-normal-medium'), ...(outlined ? { color: c('primary-normal'), boxShadow: `inset 0 0 0 1px ${c('primary-normal')}` } : { color: c('background-50'), backgroundColor: c('primary-normal') }) }
  return (
    <button type="button" style={style} onClick={onClick} {...meta('button', { variant: outlined ? 'outlined' : 'filled' }, '')}>
      {label}
    </button>
  )
}

const Card = ({ children }: { children: ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 20, borderRadius: radius('medium'), backgroundColor: c('background-50'), boxShadow: shadow('card') }}>{children}</div>

/** First screen: a title, a sentence and the one action. */
export function Welcome() {
  const ui = useScreen()
  return (
    <div style={{ ...page, justifyContent: 'space-between' }} {...meta('welcome', {}, '')}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 96 }}>
        <span style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c('primary-light'), border: `2px solid ${c('primary-normal')}` }} aria-hidden />
        <h1 style={{ margin: 0, ...text('mobile-heading-h1') }}>Welcome to Familychatui</h1>
        <p style={{ margin: 0, ...text('mobile-body-normal-regular'), color: c('text-disabled') }}>This is an example screen. Replace it with the product’s first screen.</p>
      </div>
      <Button label="Get started" onClick={() => ui.go('app.home')} />
    </div>
  )
}

/** Second screen: a toast, and a dialog whose outcome the tester picks beside the phone (decision "Delete"). */
export function Home() {
  const ui = useScreen()
  const remove = () =>
    ui.modal({
      title: 'Delete data?',
      body: 'This cannot be undone.',
      primary: 'Delete',
      secondary: 'Cancel',
      onPrimary: (x) => {
        x.modal(null)
        x.toast(x.decide('Delete') === 'Fails' ? { type: 'error', message: 'Could not delete. Try again.' } : { type: 'success', message: 'Data deleted.' })
      },
    })
  return (
    <div style={page} {...meta('home', {}, '')}>
      <h1 style={{ margin: 0, ...text('mobile-heading-h1') }}>Home</h1>
      <Card>
        <span style={{ ...text('mobile-heading-h3') }}>Actions</span>
        <Button label="Show message" outlined onClick={() => ui.toast({ type: 'success', message: 'Saved.' })} />
        <Button label="Delete data" outlined onClick={remove} />
      </Card>
      <Button label="Back to welcome" onClick={() => ui.back()} />
    </div>
  )
}
