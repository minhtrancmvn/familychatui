import { useState } from 'react'
import { createPortal } from 'react-dom'
import { getModel, MODELS, type Model } from '../data/app'
import type { Attachment } from '../data/family'
import { alpha, asset, c, col, meta, oneLine, press, radius, row, shadow, text } from '../master/ds'
import { useApp } from './App'
import { ModelAvatar } from './Avatars'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { ModelMenu } from './ModelMenu'

export interface Queued {
  text: string
  modelId: string
}
export interface ComposerStart {
  draft?: string
  attachments?: (Attachment & { reading?: boolean })[]
  /** The model menu is open. */
  menu?: boolean
  voice?: 'starting' | 'recording' | 'writing'
  /** Red line at the top, e.g. a file that is too large. */
  notice?: string
  focused?: boolean
  /** A file is being dragged over the window (desktop). */
  dropping?: boolean
}
export interface ComposerProps {
  modelId: string
  onModel: (id: string) => void
  onSend: (text: string, attachments: Attachment[]) => void
  /** A reply is being written: Stop shows, and Send queues. */
  streaming?: boolean
  onStop?: () => void
  queued?: Queued[]
  onUnqueue?: (index: number) => void
  /** Side the model menu opens on: the one with more room. */
  menuSide?: 'top' | 'bottom'
  start?: ComposerStart
}
const PHOTO: Attachment = { id: 'new', name: 'balcony-plant.jpg', size: '1.8 MB', kind: 'image', src: 'pictures/balcony-plant.svg' }

/** Where a message is written: text, attachments, the model, voice and Send. */
export function Composer({ modelId, onModel, onSend, streaming, onStop, queued = [], onUnqueue, menuSide = 'top', start = {} }: ComposerProps) {
  const { t, wide, state, ui, root } = useApp()
  const [draft, setDraft] = useState(start.draft ?? '')
  const [files, setFiles] = useState(start.attachments ?? [])
  const [menu, setMenu] = useState(!!start.menu)
  const [voice, setVoice] = useState(start.voice)
  const model = getModel(modelId)
  const blind = files.some((f) => f.kind === 'image') && !model.vision
  const has = draft.trim().length > 0 || files.length > 0
  const canSend = has && !blind && !files.some((f) => f.reading)
  const typed = draft.match(/(?:^|\s)@(\w*)$/)?.[1]
  const mention: Model[] = typed === undefined ? [] : MODELS.filter((m) => !state.hiddenModelIds.includes(m.id) && m.name.toLowerCase().includes(typed.toLowerCase())).slice(0, 6)
  const pick = press(menu ? 'surface-2' : null, 'surface-2')
  const send = () => {
    if (!canSend) return
    onSend(draft.trim(), files)
    setDraft('')
    setFiles([])
  }
  return (
    <div style={{ position: 'relative' }} {...meta('composer', { state: voice ?? (streaming ? 'reply being written' : has ? 'filled' : 'empty') })}>
      {start.dropping && root && createPortal(
        <div style={{ position: 'absolute', inset: 12, zIndex: 50, display: 'grid', placeItems: 'center', borderRadius: radius('composer'), border: `4px dashed ${c('accent')}`, backgroundColor: alpha(c('bg'), 0.85), backdropFilter: 'blur(8px)' }} {...meta('drop area')}>
          <div style={col(12, { alignItems: 'center', textAlign: 'center' })}>
            <Icon name="paperclip" size={32} color={c('accent-text')} />
            <p style={text('heading-dialog')}>{t('composer.drop')}</p>
            <p style={{ color: c('muted'), ...text('label-regular') }}>{t('composer.dropHint')}</p>
          </div>
        </div>,
        root,
      )}
      {mention.length > 0 && (
        <div role="listbox" aria-label={t('composer.switchFor')} style={{ position: 'absolute', left: 0, ...(menuSide === 'top' ? { bottom: '100%', marginBottom: 8 } : { top: '100%', marginTop: 8 }), zIndex: 30, width: 320, maxWidth: '100%', padding: 6, borderRadius: radius('large'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), boxShadow: shadow('picker') }} {...meta('mention list', { models: mention.length })}>
          <div style={{ padding: '4px 8px', color: c('muted'), ...text('caption-medium') }}>{t('composer.switchFor')}</div>
          {mention.map((m, i) => {
            const look = press(i === 0 ? 'surface-2' : null, 'surface-2')
            return (
              <button key={m.id} type="button" role="option" aria-selected={i === 0} onClick={() => (onModel(m.id), setDraft(draft.replace(/@\w*$/, '')))} className={look.className} style={{ ...row(10), width: '100%', minHeight: wide ? 36 : 44, padding: '6px 8px', borderRadius: radius('small'), ...text('label-medium'), ...look.style }}>
                <ModelAvatar model={m} size={24} />
                {m.name}
              </button>
            )
          })}
        </div>
      )}
      {queued.length > 0 && (
        <ul aria-label={t('composer.queued')} style={col(6, { marginBottom: 8 })}>
          {queued.map((q, i) => (
            <li key={i} style={row(10, { padding: '4px 4px 4px 12px', borderRadius: radius('large'), border: `1px solid ${c('border')}`, backgroundColor: c('surface-2') })} {...meta('queued message')}>
              <Icon name="clock" size={16} color={c('muted')} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', ...oneLine, ...text('label-regular') }}>{q.text}</span>
                <span style={row(6, { color: c('muted'), ...text('caption-regular') })}>
                  <ModelAvatar model={getModel(q.modelId)} size={14} />
                  {t('composer.queued')}
                </span>
              </span>
              <IconButton icon="x" iconSize={16} label={t('composer.unqueue')} onClick={() => onUnqueue?.(i)} />
            </li>
          ))}
        </ul>
      )}
      <div className="fc-composer" data-focus={start.focused} style={{ borderRadius: radius('composer'), backgroundColor: c('surface') }}>
        {(start.notice || blind) && (
          <p role="alert" style={{ padding: '12px 16px 0', color: c('danger'), ...text('caption-regular') }}>
            {blind ? t('composer.noVision', { model: model.name }) : start.notice}
          </p>
        )}
        {files.length > 0 && (
          <ul aria-label={t('composer.attachments')} style={row(12, { padding: '14px 12px 0', overflow: 'hidden' })}>
            {files.map((f) => (
              <li key={f.id} style={{ position: 'relative', flexShrink: 0 }} {...meta('attachment', { kind: f.kind, reading: !!f.reading })}>
                {f.kind === 'image' ? (
                  <img src={asset(f.src!)} alt={f.name} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: radius('medium'), border: `1px solid ${c('border')}` }} />
                ) : (
                  <div style={row(8, { width: 176, height: 64, padding: '0 12px', borderRadius: radius('medium'), border: `1px solid ${c('border')}`, backgroundColor: c('surface-2') })}>
                    <Icon name={f.reading ? 'loader-circle' : 'file-text'} className={f.reading ? 'fc-spin' : undefined} color={c('muted')} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ ...oneLine, ...text('caption-medium') }}>{f.name}</div>
                      <div style={{ color: c('muted'), ...text('caption-regular') }}>{f.reading ? t('composer.reading') : f.size}</div>
                    </div>
                  </div>
                )}
                <button type="button" aria-label={t('composer.remove', { name: f.name })} onClick={() => setFiles(files.filter((x) => x !== f))} style={{ position: 'absolute', top: -8, right: -8, width: wide ? 24 : 28, height: wide ? 24 : 28, display: 'grid', placeItems: 'center', borderRadius: radius('full'), border: `2px solid ${c('surface')}`, backgroundColor: c('text'), color: c('bg') }}>
                  <Icon name="x" size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <textarea
          rows={draft.length > (wide ? 90 : 38) ? 2 : 1}
          value={draft}
          aria-label={t('composer.message')}
          placeholder={model.image ? t('composer.describePicture') : t('composer.placeholder', { model: model.name })}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && (e.metaKey || e.ctrlKey || (wide && state.enterToSend && !e.shiftKey))) {
              e.preventDefault()
              send()
            }
          }}
          style={{ display: 'block', width: '100%', resize: 'none', padding: '14px 16px 4px', ...text('message-regular') }}
        />
        {voice ? (
          <div style={row(8, { padding: '0 8px 8px' })} {...meta('voice bar', { state: voice })}>
            <IconButton icon="x" iconSize={18} label={t('voice.cancel')} onClick={() => setVoice(undefined)} />
            <p role="status" style={row(8, { flex: 1, ...text('label-regular') })}>
              {voice === 'recording' ? <span className="fc-pulse" style={{ width: 10, height: 10, borderRadius: radius('full'), backgroundColor: c('danger') }} /> : <Icon name="loader-circle" size={16} className="fc-spin" color={c('muted')} />}
              {t(`voice.${voice}`)}
              {voice === 'recording' && <span style={{ color: c('muted'), fontVariantNumeric: 'tabular-nums' }}>0:07</span>}
            </p>
            {voice === 'recording' && (
              <IconButton
                icon="check"
                fill="accent"
                label={t('voice.finish')}
                onClick={() => {
                  setVoice('writing')
                  ui.after(1200, () => (setVoice(undefined), setDraft('What should we pack for the trip?')))
                }}
              />
            )}
          </div>
        ) : (
          <div style={row(4, { padding: '0 8px 8px' })}>
            <IconButton icon="paperclip" iconSize={18} label={t('composer.attach')} disabled={files.length >= 6} onClick={() => setFiles([...files, { ...PHOTO, id: `new${files.length}` }])} />
            <div style={{ position: 'relative' }}>
              <button type="button" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className={pick.className} style={{ ...row(8), height: wide ? 36 : 44, maxWidth: wide ? 224 : 152, padding: '0 10px 0 6px', borderRadius: radius('full'), ...text('label-medium'), ...pick.style }} {...meta('model picker')}>
                <ModelAvatar model={model} size={24} />
                <span style={oneLine}>{model.name}</span>
                <Icon name="chevron-down" size={16} color={c('muted')} />
              </button>
              {menu && <ModelMenu selectedId={modelId} at={{ left: wide ? 0 : -24, ...(menuSide === 'top' ? { bottom: '100%', marginBottom: 8 } : { top: '100%', marginTop: 8 }) }} onSelect={(id) => (onModel(id), setMenu(false))} />}
            </div>
            <div style={{ flex: 1 }} />
            {!(streaming && has) && (
              <IconButton
                icon="mic"
                iconSize={18}
                round
                label={t('voice.start')}
                onClick={() => {
                  setVoice('starting')
                  ui.after(500, () => setVoice('recording'))
                }}
              />
            )}
            {streaming && <IconButton icon="square" iconSize={14} filledIcon fill="text" label={t('composer.stop')} onClick={onStop} />}
            {(!streaming || has) && <IconButton icon="arrow-up" fill="accent" label={t(streaming ? 'composer.queue' : 'composer.send')} disabled={!canSend} onClick={send} />}
          </div>
        )}
      </div>
      {wide && (
        <p style={{ marginTop: 8, textAlign: 'center', color: c('muted'), ...text('caption-regular') }}>
          {t('composer.hintAt')} · {t(state.enterToSend ? 'composer.hintShift' : 'composer.hintCmd')}
        </p>
      )}
    </div>
  )
}
