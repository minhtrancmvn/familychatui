import { useState, type ReactNode } from 'react'
import { c, col, meta, row, shadow } from '../master/ds'
import { useApp } from './App'
import { IconButton } from './IconButton'
import { Sidebar, type SidebarStart } from './Sidebar'

export interface ShellProps {
  /** Current row or link of the sidebar. */
  current?: string
  /** Left side of the header. */
  title?: ReactNode
  /** Buttons at the right of the header. */
  actions?: ReactNode
  /** The new chat screen has no line under its header. */
  bordered?: boolean
  /** Phone: the drawer is open when the screen starts (canvas). */
  drawerOpen?: boolean
  sidebar?: SidebarStart
  /** Beside the chat on desktop, over it on a phone: the open file. */
  panel?: ReactNode
  children: ReactNode
}
/** Signed-in layout. Desktop: a 288px sidebar that can be hidden. Phone: the same sidebar as a drawer over the page. */
export function Shell({ current, title, actions, bordered = true, drawerOpen, sidebar, panel, children }: ShellProps) {
  const { t, wide, state, set } = useApp()
  const [open, setOpen] = useState(!!drawerOpen)
  return (
    <div style={{ display: 'flex', flex: 1, minHeight: 0 }} {...meta('shell', { layout: wide ? 'desktop' : 'phone', sidebar: wide ? (state.sidebarHidden ? 'hidden' : 'shown') : open ? 'open' : 'closed' })}>
      {wide && !state.sidebarHidden && (
        <aside style={{ width: 288, flexShrink: 0, borderRight: `1px solid ${c('border')}` }} data-motion="panel">
          <Sidebar current={current} start={sidebar} onHide={() => set({ sidebarHidden: true })} />
        </aside>
      )}
      <main style={{ display: 'flex', flex: 1, minWidth: 0 }}>
        <div style={col(0, { flex: 1, minWidth: 0 })}>
          <header style={row(4, { height: 56, flexShrink: 0, padding: wide ? '0 16px' : '0 8px', borderBottom: bordered ? `1px solid ${c('border')}` : undefined })} {...meta('page header')}>
            {!wide && <IconButton icon="menu" label={t('openMenu')} onClick={() => setOpen(true)} />}
            {wide && state.sidebarHidden && <IconButton icon="panel-left-open" label={t('nav.showSidebar')} onClick={() => set({ sidebarHidden: false })} />}
            <div style={{ flex: 1, minWidth: 0 }}>{title}</div>
            {actions}
          </header>
          {children}
        </div>
        {panel && <div style={wide ? { width: '50%', borderLeft: `1px solid ${c('border')}` } : { position: 'absolute', inset: 0, zIndex: 10 }}>{panel}</div>}
      </main>
      {!wide && open && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
          <div onClick={() => setOpen(false)} style={{ position: 'absolute', inset: 0, backgroundColor: c('overlay') }} />
          <aside aria-label={t('menu')} style={{ position: 'absolute', inset: '0 auto 0 0', width: '85%', maxWidth: 320, boxShadow: shadow('dialog') }} data-motion="panel">
            <Sidebar current={current} start={sidebar} onHide={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </div>
  )
}
