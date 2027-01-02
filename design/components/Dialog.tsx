import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'
import { c, meta, radius, row, shadow, text } from '../master/ds'
import { useApp } from './App'
import { Button } from './Button'
import { IconButton } from './IconButton'

export interface DialogProps {
  title: string
  onClose?: () => void
  children: ReactNode
}
/** Over the whole screen: a sheet from the bottom edge on phones, a 448px card in the middle on desktop. Escape, the X and a tap outside close it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const { wide, t, root } = useApp()
  const dialog = (
    <div onClick={(e) => e.target === e.currentTarget && onClose?.()} style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', alignItems: wide ? 'center' : 'flex-end', justifyContent: 'center', padding: wide ? 16 : 0, backgroundColor: c('overlay') }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="fc-scroll" style={{ width: '100%', maxWidth: wide ? 448 : undefined, maxHeight: '90%', overflowY: 'auto', padding: 20, borderRadius: wide ? radius('large') : `${radius('large')} ${radius('large')} 0 0`, backgroundColor: c('surface'), boxShadow: shadow('dialog') }} {...meta('dialog', { layout: wide ? 'card' : 'sheet' })}>
        <div style={row(16, { justifyContent: 'space-between', marginBottom: 16 })}>
          <h2 style={text('heading-dialog')}>{title}</h2>
          <IconButton icon="x" label={t('close')} onClick={onClose} style={{ marginRight: -8 }} />
        </div>
        {children}
      </div>
    </div>
  )
  return root ? createPortal(dialog, root) : dialog
}

export interface ConfirmDialogProps {
  title: string
  body: string
  confirmLabel: string
  onConfirm?: () => void
  onClose?: () => void
}
/** Asks before something is lost. The red button says what it does (Delete chat, Log out), never "OK". */
export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const { t } = useApp()
  return (
    <Dialog title={title} onClose={onClose}>
      <p style={{ color: c('muted'), ...text('label-regular') }}>{body}</p>
      <div style={row(8, { justifyContent: 'flex-end', marginTop: 24 })}>
        <Button onClick={onClose}>{t('cancel')}</Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
