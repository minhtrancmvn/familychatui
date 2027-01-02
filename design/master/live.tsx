// The prototype player asks for a toast and a dialog. The app has no toasts (a result shows beside the button that
// caused it) and its dialogs are part of its screens, so these are only for the player itself.
import type { LiveKit } from '@studio/proto/live/engine'
import { c, col, press, radius, shadow, text } from './ds'

export const kit: LiveKit = {
  Toast: ({ toast }) => (
    <div className="fc" role="status" style={{ padding: 12, borderRadius: radius('medium'), backgroundColor: c('text'), color: c('bg'), ...text('label-medium') }}>
      {toast.message}
    </div>
  ),
  Modal: ({ modal, api, close }) => {
    const look = press('accent-strong', 'accent-strong-hover')
    return (
      <div className="fc" role="dialog" aria-modal aria-label={modal.title} style={col(16, { width: 340, padding: 20, borderRadius: radius('large'), backgroundColor: c('surface'), color: c('text'), boxShadow: shadow('dialog') })}>
        <span style={text('heading-dialog')}>{modal.title}</span>
        <span style={text('label-regular')}>{modal.body}</span>
        {modal.primary && (
          <button type="button" className={look.className} style={{ height: 44, borderRadius: radius('medium'), textAlign: 'center', color: c('accent-fg'), ...text('label-medium'), ...look.style }} onClick={() => (modal.onPrimary ? modal.onPrimary(api) : close())}>
            {modal.primary}
          </button>
        )}
        {modal.secondary && (
          <button type="button" style={{ height: 44, textAlign: 'center', ...text('label-medium') }} onClick={() => (modal.onSecondary ? modal.onSecondary(api) : close())}>
            {modal.secondary}
          </button>
        )}
      </div>
    )
  },
}
