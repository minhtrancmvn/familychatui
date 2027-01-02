// The prototype player's toast and dialog (LiveKit), drawn from tokens. Replace them with the component library's own
// Toast / Dialog once the project has them.
import type { CSSProperties } from 'react'
import type { LiveKit } from '@studio/proto/live/engine'
import { c, radius, text } from './ds'

const TONE = { success: 'aux-green-600', error: 'aux-red-600', warning: 'aux-yellow-600', information: 'aux-blue-600' } as const
const button = (primary: boolean): CSSProperties => ({ all: 'unset', boxSizing: 'border-box', height: 44, display: 'grid', placeItems: 'center', borderRadius: radius('small'), cursor: 'pointer', backgroundColor: primary ? c('primary-normal') : c('background-50'), color: primary ? c('background-50') : c('primary-normal'), boxShadow: primary ? undefined : `inset 0 0 0 1px ${c('primary-normal')}`, ...text('mobile-body-normal-medium') })

export const kit: LiveKit = {
  Toast: ({ toast }) => (
    <div role="status" style={{ boxSizing: 'border-box', padding: 12, borderRadius: radius('small'), backgroundColor: c(TONE[toast.type ?? 'information']), color: c('background-50'), ...text('mobile-body-normal-medium') }}>
      {toast.message}
    </div>
  ),
  Modal: ({ modal, api, close }) => (
    <div role="dialog" aria-modal aria-label={modal.title} style={{ boxSizing: 'border-box', width: 340, display: 'flex', flexDirection: 'column', gap: 16, padding: 20, borderRadius: radius('large'), backgroundColor: c('background-50'), color: c('text-normal') }}>
      <span style={{ ...text('mobile-heading-h2') }}>{modal.title}</span>
      <span style={{ ...text('mobile-body-normal-regular') }}>{modal.body}</span>
      {modal.primary && (
        <button type="button" style={button(true)} onClick={() => (modal.onPrimary ? modal.onPrimary(api) : close())}>
          {modal.primary}
        </button>
      )}
      {modal.secondary && (
        <button type="button" style={button(false)} onClick={() => (modal.onSecondary ? modal.onSecondary(api) : close())}>
          {modal.secondary}
        </button>
      )}
    </div>
  ),
}
