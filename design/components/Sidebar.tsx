import { useState } from 'react'
import { APP_NAME, getModel, type CopyKey } from '../data/app'
import { chatsOf, type Chat } from '../data/family'
import { c, col, meta, oneLine, press, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { ModelAvatar, ProfileAvatar } from './Avatars'
import { ConfirmDialog } from './Dialog'
import { SearchField } from './Fields'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { Logo } from './Logo'
import { Menu, MenuItem } from './Menu'

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
const GROUPS: Chat['group'][] = ['today', 'yesterday', 'week', 'month', 'older']

export interface SidebarStart {
  query?: string
  /** Chat whose ⋯ menu is open. */
  menuFor?: string
  /** Chat being renamed in place. */
  renaming?: string
  /** Chat about to be deleted. */
  deleting?: string
}
export interface SidebarProps {
  /** Which row or link is current: a chat id, 'explore' or 'settings'. */
  current?: string
  /** Hides the sidebar (desktop) or closes the drawer (phone). */
  onHide?: () => void
  /** What is open when the screen starts (canvas). */
  start?: SidebarStart
}
/** Chats and navigation: pinned chats in the order people dragged them to, then the rest by day. */
export function Sidebar({ current, onHide, start = {} }: SidebarProps) {
  const { t, wide, state, set, go } = useApp()
  const [query, setQuery] = useState(start.query ?? '')
  const [menuFor, setMenuFor] = useState(start.menuFor)
  const [renaming, setRenaming] = useState(start.renaming)
  const [deleting, setDeleting] = useState(start.deleting)
  const profile = state.profiles.find((p) => p.id === state.profileId)!
  const q = fold(query.trim())
  const own = chatsOf(state)
  const listed = own.filter((chat) => !q || fold(chat.title).includes(q))
  const pinned = listed.filter((chat) => chat.pinned)
  const hits = q.length < 2 ? [] : own.flatMap((chat) => {
    const m = chat.messages.find((x) => fold(x.content).includes(q))
    if (!m) return []
    const plain = m.content.replace(/[*#`]/g, '').replace(/\s+/g, ' ')
    const at = fold(plain).indexOf(q)
    return at < 0 ? [] : [{ chat, before: (at > 24 ? '…' : '') + plain.slice(Math.max(0, at - 24), at), match: plain.slice(at, at + q.length), after: plain.slice(at + q.length, at + 60) }]
  })
  const open = (id: string) => {
    set({ chatId: id, chats: state.chats.map((chat) => (chat.id === id ? { ...chat, unseen: false } : chat)) })
    go('chat')
  }
  const change = (id: string, patch: Partial<Chat>) => set({ chats: state.chats.map((chat) => (chat.id === id ? { ...chat, ...patch } : chat)) })
  const label = { padding: '0 8px 4px', color: c('muted'), ...text('caption-medium') }
  const rowHeight = wide ? 36 : 44
  const newChat = press('accent-strong', 'accent-strong-hover')
  const explore = press(current === 'explore' ? 'surface-3' : null, 'surface-2')
  const switcher = press(null, 'surface-2')

  const item = (chat: Chat) => {
    const active = chat.id === current
    const grip = chat.pinned && !q
    const look = press(active ? 'surface-3' : null, active ? 'surface-3' : 'surface-2')
    if (renaming === chat.id)
      return (
        <li key={chat.id}>
          <input
            className="fc-field"
            data-focus
            aria-label={t('chat.titleLabel')}
            defaultValue={chat.title}
            onBlur={(e) => {
              if (e.target.value.trim()) change(chat.id, { title: e.target.value.trim() })
              setRenaming(undefined)
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            style={{ width: '100%', height: rowHeight, padding: '0 8px', borderRadius: radius('small'), backgroundColor: c('surface'), ...text('label-regular') }}
          />
        </li>
      )
    return (
      <li key={chat.id} className="fc-quiet-host" style={{ position: 'relative' }} {...meta('chat row', { active, pinned: !!chat.pinned, unseen: !!chat.unseen })}>
        <button type="button" aria-label={chat.title} aria-current={active ? 'page' : undefined} onClick={() => open(chat.id)} className={look.className} style={{ ...row(10), width: '100%', minHeight: rowHeight, padding: `0 ${wide ? 36 : 48}px 0 ${grip ? (wide ? 32 : 44) : 8}px`, borderRadius: radius('small'), ...look.style }}>
          <ModelAvatar model={getModel(chat.modelId)} size={20} />
          <span style={{ ...oneLine, ...text(chat.unseen ? 'label-semibold' : active ? 'label-medium' : 'label-regular') }}>{chat.title}</span>
          {chat.unseen && <span style={{ flexShrink: 0, padding: '2px 8px', borderRadius: radius('full'), backgroundColor: c('accent-strong'), color: c('accent-fg'), ...text('caption-medium') }}>{t('nav.new')}</span>}
        </button>
        {grip && (
          <span role="img" aria-label={t('nav.dragPinned', { title: chat.title })} style={{ position: 'absolute', left: 0, top: 0, width: wide ? 28 : 44, height: rowHeight, display: 'grid', placeItems: 'center', color: c('muted'), cursor: 'grab' }}>
            <Icon name="grip-vertical" size={16} />
          </span>
        )}
        <span className={wide && !active && menuFor !== chat.id ? 'fc-quiet' : undefined} style={{ position: 'absolute', right: wide ? 0 : 2, top: 0 }}>
          <IconButton icon="ellipsis" iconSize={16} label={t('chat.options', { title: chat.title })} onClick={() => setMenuFor(menuFor === chat.id ? undefined : chat.id)} />
        </span>
        {menuFor === chat.id && (
          <Menu at={{ right: 4, top: '100%' }}>
            <MenuItem icon="pencil" onClick={() => (setMenuFor(undefined), setRenaming(chat.id))}>{t('chat.rename')}</MenuItem>
            <MenuItem icon={chat.pinned ? 'pin-off' : 'pin'} onClick={() => (setMenuFor(undefined), change(chat.id, { pinned: !chat.pinned }))}>{t(chat.pinned ? 'chat.unpin' : 'chat.pin')}</MenuItem>
            <MenuItem danger icon="trash-2" onClick={() => (setMenuFor(undefined), setDeleting(chat.id))}>{t('chat.delete')}</MenuItem>
          </Menu>
        )}
      </li>
    )
  }
  const toDelete = state.chats.find((chat) => chat.id === deleting)

  return (
    <>
      <div style={col(0, { height: '100%', minHeight: 0, backgroundColor: c('sidebar') })} {...meta('sidebar', { layout: wide ? 'fixed' : 'drawer' })}>
        <div style={row(10, { padding: '16px 8px 12px 16px' })}>
          <Logo size={30} />
          <span style={{ flex: 1, ...oneLine, ...text('heading-brand') }}>{APP_NAME}</span>
          {onHide && <IconButton icon="panel-left-close" label={t(wide ? 'nav.hideSidebar' : 'nav.closeMenu')} onClick={onHide} style={{ margin: '-6px 0' }} />}
        </div>
        <div style={col(4, { padding: '0 12px' })}>
          <button type="button" onClick={() => (set({ modelId: state.defaultModelId }), go('new-chat'))} className={newChat.className} style={{ ...row(8), height: wide ? 40 : 44, padding: '0 12px', borderRadius: radius('medium'), color: c('accent-fg'), ...text('label-medium'), ...newChat.style }}>
            <Icon name="plus" size={16} />
            {t('nav.newChat')}
          </button>
          <button type="button" onClick={() => go('explore')} className={explore.className} style={{ ...row(8), height: wide ? 40 : 44, padding: '0 12px', borderRadius: radius('medium'), ...text('label-medium'), ...explore.style }}>
            <Icon name="compass" size={16} />
            {t('nav.explore')}
          </button>
        </div>
        <div style={{ padding: '12px 12px 0' }}>
          <SearchField value={query} onChange={setQuery} placeholder={t('nav.search')} focused={!!start.query} />
        </div>
        <nav aria-label={t('nav.chats')} className="fc-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', marginTop: 4, padding: '0 8px 8px' }}>
          {pinned.length > 0 && (
            <section style={{ marginTop: 12 }}>
              <h3 style={label}>{t('nav.pinned')}</h3>
              <ul>{pinned.map(item)}</ul>
            </section>
          )}
          {GROUPS.map((g) => {
            const chats = listed.filter((chat) => !chat.pinned && chat.group === g)
            return chats.length > 0 && (
              <section key={g} style={{ marginTop: 12 }}>
                <h3 style={label}>{t(`group.${g}` as CopyKey)}</h3>
                <ul>{chats.map(item)}</ul>
              </section>
            )
          })}
          {listed.length === 0 && <p style={{ padding: hits.length ? 12 : '24px 12px', textAlign: 'center', color: c('muted'), ...text('label-regular') }}>{t(query ? (hits.length ? 'nav.noTitleMatch' : 'nav.noMatch') : 'nav.empty')}</p>}
          {hits.length > 0 && (
            <section style={{ marginTop: 12 }}>
              <h3 style={label}>{t('nav.inMessages')}</h3>
              <ul>
                {hits.map(({ chat, before, match, after }) => {
                  const look = press(null, 'surface-2')
                  return (
                    <li key={chat.id}>
                      <button type="button" aria-label={`${t('nav.inMessages')}: ${chat.title}`} onClick={() => open(chat.id)} className={look.className} style={{ display: 'block', width: '100%', padding: 8, borderRadius: radius('small'), ...look.style }} {...meta('search result')}>
                        <span style={{ display: 'block', ...oneLine, ...text('label-regular') }}>{chat.title}</span>
                        <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: c('muted'), ...text('caption-regular') }}>
                          {before}
                          <mark style={{ backgroundColor: c('accent-soft'), color: c('text'), fontWeight: text('caption-medium').fontWeight }}>{match}</mark>
                          {after}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </nav>
        <div style={row(4, { padding: 8, borderTop: `1px solid ${c('border')}` })}>
          <button type="button" aria-label={`${t('nav.switchProfile')}: ${profile.name}`} onClick={() => go('profiles')} className={switcher.className} style={{ ...row(10), flex: 1, minWidth: 0, padding: '6px 8px', borderRadius: radius('medium'), ...switcher.style }}>
            <ProfileAvatar profile={profile} size={34} />
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', ...oneLine, ...text('label-medium') }}>{profile.name}</span>
              <span style={{ display: 'block', color: c('muted'), ...text('caption-regular') }}>{t('nav.switchProfile')}</span>
            </span>
          </button>
          <IconButton icon="settings" label={t('nav.settings')} onClick={() => go('settings')} style={{ borderRadius: radius('medium'), ...(current === 'settings' ? { '--rest': c('surface-3'), color: c('text') } : {}) } as never} />
        </div>
      </div>
      {toDelete && (
        <ConfirmDialog
          title={t('chat.deleteTitle')}
          body={t('chat.deleteBody', { title: toDelete.title })}
          confirmLabel={t('chat.deleteConfirm')}
          onClose={() => setDeleting(undefined)}
          onConfirm={() => {
            set({ chats: state.chats.filter((chat) => chat.id !== deleting) })
            setDeleting(undefined)
            if (current === deleting) go('new-chat')
          }}
        />
      )}
    </>
  )
}
