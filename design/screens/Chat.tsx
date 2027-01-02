import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { App, useApp, type AppProps } from '../components/App'
import { ModelAvatar } from '../components/Avatars'
import { Button } from '../components/Button'
import { Composer, type ComposerStart, type Queued } from '../components/Composer'
import { Spinner } from '../components/Controls'
import { ConfirmDialog, Dialog } from '../components/Dialog'
import { TextField } from '../components/Fields'
import { FilePanel, type FilePanelProps } from '../components/FilePanel'
import { Icon } from '../components/Icon'
import { IconButton } from '../components/IconButton'
import { Menu, MenuItem } from '../components/Menu'
import { Reply, UserMessage } from '../components/Message'
import { ShareDialog } from '../components/Profiles'
import { Shell } from '../components/Shell'
import type { SidebarStart } from '../components/Sidebar'
import { getModel } from '../data/app'
import { chatsOf, type Attachment, type Message } from '../data/family'
import { fileIn } from '../data/files'
import { asset, c, col, meta, oneLine, press, radius, row, shadow, text } from '../master/ds'

export interface ChatProps {
  /** loading: opening a chat. missing: it was deleted, or belongs to someone else. */
  load?: 'loading' | 'missing'
  composer?: ComposerStart
  queued?: Queued[]
  /** The ⋯ menu of the header is open. */
  menuOpen?: boolean
  dialog?: 'rename' | 'delete' | 'share chat' | 'share answer'
  sentTo?: string[]
  /** "Retry with…" is open. */
  retryOpen?: boolean
  reading?: 'playing' | 'failed'
  /** The reader scrolled up: the round button jumps to the latest message. */
  scrolledUp?: boolean
  /** The open file of the last reply, by name. */
  file?: string
  fileView?: Pick<FilePanelProps, 'view' | 'editing' | 'problem'>
  /** The photo open full size. */
  photo?: boolean
  drawerOpen?: boolean
  sidebar?: SidebarStart
}
/** A conversation. */
export function Chat({ device, state, grow, ...props }: ChatProps & Pick<AppProps, 'device' | 'state' | 'grow'>) {
  return (
    <App device={device} state={state} grow={grow}>
      <ChatPage {...props} />
    </App>
  )
}

const SAMPLE = 'This is a sample answer: the prototype has no model behind it.\n\n- In the app the words arrive one by one.\n- **Stop** keeps what was written so far.'

function ChatPage(p: ChatProps) {
  const { t, wide, state, set, go, ui } = useApp()
  const chat = p.load ? undefined : chatsOf(state).find((x) => x.id === state.chatId)
  const [modelId, setModelId] = useState(chat?.modelId ?? state.defaultModelId)
  const [menu, setMenu] = useState(!!p.menuOpen)
  const [dialog, setDialog] = useState(p.dialog)
  const [title, setTitle] = useState(chat?.title ?? '')
  const [queued, setQueued] = useState(p.queued ?? [])
  const [fileName, setFileName] = useState(p.file)
  const [photo, setPhoto] = useState<Attachment | undefined>(p.photo ? chat?.messages.flatMap((m) => m.attachments ?? []).find((a) => a.kind === 'image') : undefined)
  const [up, setUp] = useState(!!p.scrolledUp)
  const scroller = useRef<HTMLDivElement>(null)
  const messages = chat?.messages ?? []
  const last = messages[messages.length - 1]
  const streaming = last?.status === 'streaming'

  useLayoutEffect(() => {
    if (scroller.current && !up) scroller.current.scrollTop = scroller.current.scrollHeight
  }, [messages.length, last?.content, last?.status, up])

  const patchChat = (messages: Message[], more = {}) => set({ chats: state.chats.map((x) => (x.id === state.chatId ? { ...x, messages, ...more } : x)) })
  const ask = (words: string, model: string, attachments: Attachment[] = []) => {
    const id = `${state.chatId}-${messages.length}`
    patchChat([...messages, { id: `${id}q`, role: 'user', content: words, modelId: model, status: 'done', attachments }, { id: `${id}a`, role: 'assistant', content: '', modelId: model, status: 'streaming' }], { modelId: model })
  }
  const finish = (change: Partial<Message>) => patchChat([...messages.slice(0, -1), { ...last, ...change }])

  // The player only: a reply goes from dots to words to done; then the next queued message goes out.
  useEffect(() => {
    if (!ui.live || !streaming) return
    const timer = window.setTimeout(() => {
      if (getModel(last.modelId).image) return finish({ status: 'done', attachments: [{ id: 'made', name: 'picture.png', size: '1.1 MB', kind: 'image', src: 'pictures/lanterns.svg' }] })
      if (!last.content) return finish({ content: SAMPLE.slice(0, 64) })
      if (ui.decide('Reply') === 'Fails') return finish({ status: 'error', error: 'HTTP 503' })
      finish({ content: SAMPLE, status: 'done' })
    }, 1400)
    return () => window.clearTimeout(timer)
  })
  useEffect(() => {
    if (!ui.live || streaming || queued.length === 0) return
    const timer = window.setTimeout(() => {
      const [next, ...rest] = queued
      setQueued(rest)
      ask(next.text, next.modelId)
    }, 300)
    return () => window.clearTimeout(timer)
  })

  if (!chat)
    return (
      <Shell drawerOpen={p.drawerOpen}>
        {p.load === 'loading' ? (
          <div aria-busy="true" aria-label={t('loading')} style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
            <Spinner />
          </div>
        ) : (
          <div style={col(16, { flex: 1, alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' })} {...meta('chat not found')}>
            <p style={{ color: c('muted') }}>{t('chat.notFound')}</p>
            <Button variant="primary" onClick={() => go('new-chat')}>{t('home.title')}</Button>
          </div>
        )}
      </Shell>
    )

  const model = getModel(chat.modelId)
  const withFile = fileName ? messages.find((m) => m.content.includes(` ${fileName}\n`)) : undefined
  const file = withFile && fileName ? fileIn(withFile.content, fileName) : undefined
  const jump = press('surface', 'surface-2')
  return (
    <>
      <Shell
        current={chat.id}
        drawerOpen={p.drawerOpen}
        sidebar={p.sidebar}
        title={
          <div style={row(10)}>
            <ModelAvatar model={model} size={30} />
            <div style={{ minWidth: 0 }}>
              <h1 style={{ ...oneLine, ...text('label-semibold') }}>{chat.title}</h1>
              <div style={{ color: c('muted'), ...oneLine, ...text('caption-regular') }}>
                {model.name}
                {chat.pinned && ` · ${t('chat.pinned')}`}
                {chat.sharedBy && ` · ${t('chat.sharedBy', { name: chat.sharedBy })}`}
              </div>
            </div>
          </div>
        }
        actions={
          <>
            {(!wide || state.sidebarHidden) && <IconButton large icon="square-pen" label={t('nav.newChat')} onClick={() => go('new-chat')} />}
            <div style={{ position: 'relative' }}>
              <IconButton icon="ellipsis" label={t('chat.menu')} onClick={() => setMenu(!menu)} />
              {menu && (
                <Menu at={{ right: 0, top: '100%', marginTop: 4 }}>
                  <MenuItem icon="pencil" onClick={() => (setMenu(false), setDialog('rename'))}>{t('chat.rename')}</MenuItem>
                  <MenuItem icon={chat.pinned ? 'pin-off' : 'pin'} onClick={() => (setMenu(false), patchChat(messages, { pinned: !chat.pinned }))}>{t(chat.pinned ? 'chat.unpin' : 'chat.pin')}</MenuItem>
                  {messages.length > 0 && !streaming && <MenuItem icon="share-2" onClick={() => (setMenu(false), setDialog('share chat'))}>{t('chat.share')}</MenuItem>}
                  <MenuItem danger icon="trash-2" onClick={() => (setMenu(false), setDialog('delete'))}>{t('chat.delete')}</MenuItem>
                </Menu>
              )}
            </div>
          </>
        }
        panel={
          file && (
            <FilePanel
              key={file.name}
              file={file}
              {...p.fileView}
              onClose={() => setFileName(undefined)}
              onSave={(words) => patchChat(messages.map((m) => (m === withFile ? { ...m, content: m.content.replace(file.text, words) } : m)))}
              onFix={() => (setFileName(undefined), ask(t('file.fixMessage', { name: file.name, problem: 'The mesh has open edges, so it is not watertight.' }), chat.modelId))}
            />
          )
        }
      >
        <div style={col(0, { position: 'relative', flex: 1, minHeight: 0 })} {...meta('conversation', { messages: messages.length })}>
          <div
            ref={scroller}
            className="fc-scroll"
            onScroll={(e) => {
              const el = e.currentTarget
              if (ui.live) setUp(el.scrollHeight - el.scrollTop - el.clientHeight > 80)
            }}
            style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}
          >
            <div style={col(24, { width: '100%', maxWidth: 768, margin: '0 auto', padding: '24px 16px' })}>
              {messages.length === 0 && (
                <div style={col(12, { alignItems: 'center', padding: '64px 0', textAlign: 'center', color: c('muted') })}>
                  <ModelAvatar model={getModel(modelId)} size={48} />
                  {t('chat.empty', { model: getModel(modelId).name })}
                </div>
              )}
              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <UserMessage key={m.id} message={m} onPhoto={setPhoto} />
                ) : (
                  <Reply
                    key={m.id}
                    message={m}
                    latest={i === messages.length - 1}
                    retryOpen={p.retryOpen}
                    reading={p.reading}
                    openFile={fileName}
                    onOpenFile={(f) => setFileName(fileName === f.name ? undefined : f.name)}
                    onShare={() => setDialog('share answer')}
                    onRegenerate={(other) => patchChat([...messages.slice(0, -1), { id: `${m.id}r`, role: 'assistant', content: '', modelId: other ?? m.modelId, status: 'streaming' }], { modelId: other ?? m.modelId })}
                  />
                ),
              )}
            </div>
          </div>
          {up && (
            <button type="button" aria-label={t('chat.jump')} onClick={() => setUp(false)} className={jump.className} style={{ position: 'absolute', bottom: 128, left: '50%', marginLeft: -22, display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: radius('full'), border: `1px solid ${c('border')}`, color: c('muted'), boxShadow: shadow('menu'), ...jump.style }} {...meta('jump to latest')}>
              <Icon name="arrow-down" />
            </button>
          )}
          <div style={{ width: '100%', maxWidth: 768, margin: '0 auto', padding: wide ? '8px 16px 12px' : '8px 12px 12px' }}>
            <Composer
              modelId={modelId}
              onModel={setModelId}
              streaming={streaming}
              queued={queued}
              start={p.composer}
              onUnqueue={(i) => setQueued(queued.filter((_, n) => n !== i))}
              onStop={() => finish({ status: 'stopped' })}
              onSend={(words, attachments) => (streaming ? setQueued([...queued, { text: words || attachments[0].name, modelId }]) : ask(words, modelId, attachments))}
            />
          </div>
        </div>
      </Shell>
      {dialog === 'rename' && (
        <Dialog title={t('chat.renameTitle')} onClose={() => setDialog(undefined)}>
          <TextField hideLabel focused label={t('chat.titleLabel')} value={title} onChange={setTitle} />
          <div style={row(8, { justifyContent: 'flex-end', marginTop: 20 })}>
            <Button onClick={() => setDialog(undefined)}>{t('cancel')}</Button>
            <Button variant="primary" onClick={() => (title.trim() && patchChat(messages, { title: title.trim() }), setDialog(undefined))}>{t('chat.saveName')}</Button>
          </div>
        </Dialog>
      )}
      {dialog === 'delete' && (
        <ConfirmDialog
          title={t('chat.deleteTitle')}
          body={t('chat.deleteBody', { title: chat.title })}
          confirmLabel={t('chat.deleteConfirm')}
          onClose={() => setDialog(undefined)}
          onConfirm={() => (set({ chats: state.chats.filter((x) => x.id !== chat.id) }), go('new-chat'))}
        />
      )}
      {(dialog === 'share chat' || dialog === 'share answer') && <ShareDialog what={dialog === 'share chat' ? 'chat' : 'answer'} sentTo={p.sentTo} onClose={() => setDialog(undefined)} />}
      {photo && (
        <div role="dialog" aria-modal="true" aria-label={photo.name} style={col(0, { position: 'absolute', inset: 0, zIndex: 50, backgroundColor: c('photo-bg'), color: c('photo-text') })} {...meta('photo viewer')}>
          <div style={row(8, { padding: 8 })}>
            <span style={{ flex: 1, padding: '0 8px', opacity: 0.8, ...oneLine, ...text('label-regular') }}>{photo.name}</span>
            <button type="button" aria-label={t('close')} onClick={() => setPhoto(undefined)} style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: radius('full'), backgroundColor: c('photo-button') }}>
              <Icon name="x" />
            </button>
          </div>
          <div style={{ flex: 1, minHeight: 0, padding: '0 8px 8px' }}>
            <img src={asset(photo.src!)} alt={photo.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
        </div>
      )}
    </>
  )
}
