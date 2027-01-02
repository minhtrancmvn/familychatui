import { useState } from 'react'
import { FILE_ICONS, type ReplyFile } from '../data/files'
import { c, meta, oneLine, press, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { Icon } from './Icon'
import { IconButton } from './IconButton'

export interface FileCardProps {
  file: ReplyFile
  /** The reply is still being written: no download yet. */
  writing?: boolean
  open?: boolean
  /** Draw a download state (canvas). */
  download?: 'busy' | 'failed'
  onOpen?: (file: ReplyFile) => void
}
/** A file in a reply, 320px at most: tap to open it beside the chat (desktop) or over it (phone), or download it. */
export function FileCard({ file, writing, open, download: start, onOpen }: FileCardProps) {
  const { t, ui } = useApp()
  const [download, setDownload] = useState(start)
  const look = press(null, 'surface-2')
  const note = download === 'failed' ? t('file.failed') : download === 'busy' ? `${t('file.preparing')}…` : writing ? `${t('file.writing')}…` : t(`file.${file.kind}`)
  return (
    <div style={row(0, { width: 320, maxWidth: '100%', margin: '12px 0', borderRadius: radius('medium'), border: `1px solid ${c('border')}`, backgroundColor: c('surface') })} {...meta('file card', { kind: file.kind, state: download ?? (writing ? 'writing' : 'ready'), open: !!open })}>
      <button type="button" aria-label={t('file.open', { name: file.name })} aria-expanded={!!open} onClick={() => onOpen?.(file)} className={look.className} style={{ ...row(12), flex: 1, minWidth: 0, minHeight: 56, padding: '0 12px', borderRadius: radius('medium'), ...look.style }}>
        <Icon name={FILE_ICONS[file.kind]} color={c('accent-text')} />
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', ...oneLine, ...text('label-medium') }}>{file.name}</span>
          <span style={{ display: 'block', color: c(download === 'failed' ? 'danger' : 'muted'), ...text('caption-regular') }}>{note}</span>
        </span>
      </button>
      <IconButton
        icon="download"
        label={t('file.download', { name: file.name })}
        disabled={writing || download === 'busy'}
        style={{ marginRight: 6 }}
        onClick={() => {
          setDownload('busy')
          ui.after(1200, () => setDownload(ui.decide('Download') === 'Fails' ? 'failed' : undefined))
        }}
      />
    </div>
  )
}
