import { useState } from 'react'
import { getModel } from '../data/app'
import type { Attachment, Message as MessageData } from '../data/family'
import type { ReplyFile } from '../data/files'
import { asset, c, col, meta, oneLine, press, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { ModelAvatar } from './Avatars'
import { Icon, type IconName } from './Icon'
import { Markdown } from './Markdown'
import { ModelMenu } from './ModelMenu'

interface ActionProps {
  icon?: IconName
  label: string
  trailing?: IconName
  filled?: boolean
  onClick?: () => void
}
function Action({ icon, label, trailing, filled, onClick }: ActionProps) {
  const { wide } = useApp()
  const look = press(null, 'surface-2')
  return (
    <button type="button" onClick={onClick} className={look.className} style={{ ...row(6), height: wide ? 32 : 44, padding: `0 ${wide ? 8 : 10}px`, borderRadius: radius('small'), whiteSpace: 'nowrap', color: c('muted'), ...text('caption-medium'), ...look.style }} {...meta('reply action', { icon: icon ?? trailing ?? '' })}>
      {icon && <Icon name={icon} size={14} filled={filled} />}
      {label}
      {trailing && <Icon name={trailing} size={14} />}
    </button>
  )
}

export interface UserMessageProps {
  message: MessageData
  /** Opens a photo full size. */
  onPhoto?: (photo: Attachment) => void
}
/** What the person sent: photos, files, then the words in an orange bubble whose tail is bottom right. */
export function UserMessage({ message, onPhoto }: UserMessageProps) {
  const { t } = useApp()
  const photos = message.attachments?.filter((a) => a.kind === 'image') ?? []
  const files = message.attachments?.filter((a) => a.kind === 'file') ?? []
  return (
    <div style={col(6, { alignItems: 'flex-end' })} {...meta('user message', { photos: photos.length, files: files.length })}>
      {photos.map((p) => (
        <button key={p.id} type="button" aria-label={t('msg.openPhoto', { name: p.name })} onClick={() => onPhoto?.(p)} style={{ overflow: 'hidden', borderRadius: radius('large'), border: `1px solid ${c('border')}` }}>
          <img src={asset(p.src!)} alt={p.name} style={{ height: 160, width: 'auto' }} />
        </button>
      ))}
      {files.map((f) => (
        <span key={f.id} style={row(8, { maxWidth: 224, padding: '6px 10px', borderRadius: radius('medium'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), ...text('caption-regular') })} {...meta('file chip')}>
          <Icon name="file-text" size={16} color={c('muted')} />
          <span style={{ ...oneLine, ...text('caption-medium') }}>{f.name}</span>
          <span style={{ flexShrink: 0, color: c('muted') }}>{f.size}</span>
        </span>
      ))}
      {message.content && (
        <div style={{ maxWidth: '85%', padding: '10px 16px', borderRadius: radius('bubble'), borderBottomRightRadius: radius('tail'), backgroundColor: c('bubble-user'), color: c('bubble-user-fg'), whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', ...text('message-regular') }} {...meta('bubble', { from: 'person' })}>
          {message.content}
        </div>
      )}
    </div>
  )
}

export interface ReplyProps {
  message: MessageData
  /** The last reply also offers Regenerate and Retry with…; older ones show their actions on hover (desktop). */
  latest?: boolean
  retryOpen?: boolean
  reading?: 'playing' | 'failed'
  openFile?: string
  onOpenFile?: (file: ReplyFile) => void
  onRegenerate?: (modelId?: string) => void
  onShare?: () => void
}
/** A model's answer. Before the first words: dots (thinking), "Searching the web", or a placeholder for a picture. */
export function Reply({ message, latest, retryOpen, reading: startReading, openFile, onOpenFile, onRegenerate, onShare }: ReplyProps) {
  const { t, wide } = useApp()
  const [retry, setRetry] = useState(!!retryOpen)
  const [reading, setReading] = useState(startReading)
  const [copied, setCopied] = useState(false)
  const model = getModel(message.modelId)
  const streaming = message.status === 'streaming'
  const picture = message.attachments?.find((a) => a.kind === 'image')
  const searched = !!message.sources?.length && !!message.content
  return (
    <div className="fc-quiet-host" style={{ display: 'flex', gap: 12 }} {...meta('reply', { status: message.status, latest: !!latest })}>
      <span style={{ marginTop: 2 }}>
        <ModelAvatar model={model} size={32} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={row(8, { marginBottom: 4, flexWrap: 'wrap' })}>
          <span style={text('label-semibold')}>{model.name}</span>
          {searched && (
            <span style={row(4, { padding: '2px 8px', borderRadius: radius('full'), backgroundColor: c('surface-2'), color: c('muted'), ...text('caption-regular') })} {...meta('searched badge')}>
              <Icon name="globe" size={12} />
              {t('search.searched')}
            </span>
          )}
        </div>
        {picture ? (
          <img src={asset(picture.src!)} alt={t('msg.picture', { model: model.name })} style={{ width: wide ? 448 : '100%', height: 'auto', borderRadius: radius('large'), border: `1px solid ${c('border')}` }} {...meta('picture')} />
        ) : streaming && model.image ? (
          <div role="status" className="fc-pulse" style={col(8, { width: 240, height: 240, alignItems: 'center', justifyContent: 'center', borderRadius: radius('large'), backgroundColor: c('surface-2'), color: c('muted'), ...text('label-regular') })} {...meta('picture placeholder')}>
            <Icon name="image" size={24} />
            {t('msg.drawing')}…
          </div>
        ) : (
          <div style={{ display: 'inline-block', maxWidth: '100%', padding: '12px 16px', borderRadius: radius('bubble'), borderTopLeftRadius: radius('tail'), backgroundColor: c('bubble-bot'), ...text('message-regular') }} {...meta('bubble', { from: 'model' })}>
            {message.content ? (
              <Markdown source={message.content} streaming={streaming} onOpenFile={onOpenFile} openFile={openFile} />
            ) : streaming && message.sources ? (
              <span role="status" style={row(8, { height: 24, color: c('muted'), ...text('label-regular') })}>
                <Icon name="globe" size={16} className="fc-pulse" />
                {t('search.searching')}…
              </span>
            ) : streaming ? (
              <span role="status" aria-label={t('msg.thinking')} data-motion="typing" style={row(4, { height: 24 })}>
                {[0, 150, 300].map((delay) => (
                  <span key={delay} className="fc-typing" style={{ width: 6, height: 6, borderRadius: radius('full'), backgroundColor: c('muted'), animationDelay: `${delay}ms` }} />
                ))}
              </span>
            ) : (
              <span style={{ color: c('muted') }}>{t('msg.empty')}</span>
            )}
          </div>
        )}
        {searched && (
          <div style={{ marginTop: 8 }} {...meta('sources')}>
            <div style={{ marginBottom: 4, color: c('muted'), ...text('caption-medium') }}>{t('search.sources')}</div>
            <ul style={row(6, { flexWrap: 'wrap' })}>
              {message.sources!.map((s, i) => (
                <li key={s.host} style={row(6, { minHeight: 36, maxWidth: 256, padding: '4px 10px', borderRadius: radius('small'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), ...text('caption-regular') })}>
                  <span style={{ color: c('muted'), ...text('caption-medium') }}>{i + 1}</span>
                  <span style={oneLine}>{s.title}</span>
                  <span style={{ flexShrink: 0, color: c('muted') }}>{s.host}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {message.status === 'stopped' && <div style={{ marginTop: 4, color: c('muted'), ...text('caption-regular') }}>{t('msg.stopped')}</div>}
        {message.status === 'error' && (
          <div style={{ marginTop: 4, color: c('danger'), ...text('caption-regular') }}>
            {t('msg.error')}
            {message.error && <div style={{ marginTop: 2, color: c('muted') }}>{message.error}</div>}
          </div>
        )}
        {reading === 'failed' && (
          <p role="alert" style={{ marginTop: 4, color: c('danger'), ...text('caption-regular') }}>
            {t('msg.readFailed')}
          </p>
        )}
        {!streaming && (
          <div className={!latest && wide ? 'fc-quiet' : undefined} style={row(2, { position: 'relative', marginTop: 4, flexWrap: 'wrap' })}>
            {picture ? (
              <Action icon="download" label={t('msg.download')} />
            ) : (
              <>
                <Action icon={copied ? 'check' : 'copy'} label={t(copied ? 'copied' : 'copy')} onClick={() => setCopied(true)} />
                {message.content && <Action icon={reading === 'playing' ? 'square' : 'volume-2'} filled={reading === 'playing'} label={t(reading === 'playing' ? 'msg.stopReading' : 'msg.readAloud')} onClick={() => setReading(reading === 'playing' ? undefined : 'playing')} />}
              </>
            )}
            {message.status === 'done' && <Action icon="share-2" label={t('msg.share')} onClick={onShare} />}
            {latest && (
              <>
                <Action icon="refresh-cw" label={t('msg.regenerate')} onClick={() => onRegenerate?.()} />
                <div style={{ position: wide ? 'relative' : undefined }}>
                  <Action trailing="chevron-down" label={t('msg.retryWith')} onClick={() => setRetry(!retry)} />
                  {retry && <ModelMenu title={t('msg.retryTitle')} selectedId={message.modelId} at={{ bottom: '100%', marginBottom: 8, left: wide ? 0 : -44 }} onSelect={(id) => (setRetry(false), onRegenerate?.(id))} />}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
