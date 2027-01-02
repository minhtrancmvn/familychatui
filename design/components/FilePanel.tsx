import { useState } from 'react'
import type { ReplyFile } from '../data/files'
import { c, col, meta, oneLine, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { Button } from './Button'
import { Segmented } from './Controls'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { Code, DataTable, Markdown } from './Markdown'

export interface FilePanelProps {
  file: ReplyFile
  view?: 'preview' | 'code'
  /** Changing the text by hand. */
  editing?: boolean
  /** Draw a problem (canvas): the download or the save failed, or the 3D shape has open edges. */
  problem?: 'download' | 'save' | 'gaps'
  onSave?: (text: string) => void
  /** Sends the problem to the model as a message. */
  onFix?: () => void
  onClose?: () => void
}
/** An open file from a reply: half the window beside the chat on desktop, the whole screen on a phone. */
export function FilePanel({ file, view: startView = 'preview', editing: startEditing, problem, onSave, onFix, onClose }: FilePanelProps) {
  const { t, wide, ui } = useApp()
  const [view, setView] = useState(startView)
  const [draft, setDraft] = useState<string | null>(startEditing ? file.text : null)
  const [failed, setFailed] = useState(problem)
  const other = file.kind === 'doc' ? 'PDF' : file.kind === 'slides' ? 'PDF' : undefined
  const editing = draft !== null
  const alert = failed === 'download' ? t('file.failed') : failed === 'save' ? t('file.saveFailed') : null
  return (
    <section aria-label={file.name} style={col(0, { height: '100%', backgroundColor: c('bg') })} {...meta('file panel', { kind: file.kind, view: editing ? 'editing' : view })}>
      <header style={row(4, { height: 56, flexShrink: 0, padding: '0 8px', borderBottom: `1px solid ${c('border')}` })}>
        <h2 style={{ flex: 1, padding: '0 8px', ...oneLine, ...text('label-semibold') }}>{file.name}</h2>
        {other && (
          <Button variant="ghost" size="sm" disabled={editing} label={t('file.download', { name: file.name.replace(/\.\w+$/, '.pdf') })}>
            {other}
          </Button>
        )}
        <IconButton icon="download" label={t('file.download', { name: file.name })} disabled={editing} />
        <IconButton icon="x" label={t('file.close')} onClick={onClose} />
      </header>
      {alert && (
        <p role="alert" style={{ padding: '8px 16px 0', color: c('danger'), ...text('label-regular') }}>
          {alert}
        </p>
      )}
      <div style={row(8, { justifyContent: 'space-between', flexShrink: 0, padding: '8px 12px' })}>
        {editing ? (
          <span style={{ padding: '0 4px', color: c('muted'), ...text('label-regular') }}>{t('file.editing')}</span>
        ) : file.kind === 'code' ? (
          <span style={{ padding: '0 4px', color: c('muted'), ...text('label-regular') }}>{t('file.code')}</span>
        ) : (
          <Segmented label={t('file.view')} value={view} onChange={(v) => setView(v as typeof view)} options={[{ value: 'preview', label: t('file.preview') }, { value: 'code', label: t('file.source') }]} />
        )}
        {editing ? (
          <div style={row(8)}>
            <Button size="sm" onClick={() => (setDraft(null), setFailed(undefined))}>
              {t('cancel')}
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!draft.trim()}
              onClick={() => {
                if (ui.decide('Save file') === 'Changed elsewhere') return setFailed('save')
                onSave?.(draft)
                setDraft(null)
              }}
            >
              {t('file.save')}
            </Button>
          </div>
        ) : (
          <div style={row(4)}>
            <Button size="sm" variant="ghost" tone="muted" onClick={() => setDraft(file.text)}>
              <Icon name="pencil" size={14} />
              {t('file.edit')}
            </Button>
            <Button size="sm" variant="ghost" tone="muted">
              <Icon name="copy" size={14} />
              {t('copy')}
            </Button>
          </div>
        )}
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        {editing ? (
          <textarea aria-label={t('file.editLabel', { name: file.name })} value={draft} onChange={(e) => setDraft(e.target.value)} style={{ display: 'block', width: '100%', height: '100%', resize: 'none', padding: 16, backgroundColor: c('surface'), ...text('code-block'), ...(wide ? {} : { fontSize: text('lead-regular').fontSize }) }} />
        ) : view === 'code' || file.kind === 'code' ? (
          <pre className="fc-scroll" style={{ height: '100%', overflow: 'auto', padding: 16, backgroundColor: c('code-bg'), color: c('code-text'), whiteSpace: 'pre', ...text('code-block') }}>
            <Code code={file.text} />
          </pre>
        ) : file.kind === 'table' ? (
          <div style={{ height: '100%', overflow: 'auto', padding: '0 12px 12px', ...text('label-regular') }}>
            <DataTable rows={file.text.split('\n').map((l) => l.split(','))} />
          </div>
        ) : file.kind === 'web' ? (
          <iframe title={file.name} sandbox="" srcDoc={`<style>body{font:16px/1.5 system-ui;margin:24px}button{font:inherit;padding:8px 16px;margin-right:8px}</style>${file.text}`} style={{ display: 'block', width: '100%', height: '100%', border: 0, backgroundColor: c('tile-logo') }} />
        ) : file.kind === 'slides' ? (
          <Slides source={file.text} />
        ) : file.kind === 'model' ? (
          <Model3d name={file.name} gaps={failed === 'gaps'} onFix={onFix} />
        ) : (
          <div className="fc-scroll" style={{ height: '100%', overflowY: 'auto', padding: '16px 20px' }}>
            <div style={{ maxWidth: 672, margin: '0 auto' }}>
              <Markdown source={file.text} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

/** A presentation as a column of slides with the speaker notes under each. */
function Slides({ source }: { source: string }) {
  const { t, wide } = useApp()
  return (
    <ol className="fc-scroll" style={col(20, { height: '100%', overflowY: 'auto', padding: 16, backgroundColor: c('surface-2') })}>
      {source.split('\n---\n').map((s, i) => {
        const lines = s.split('\n')
        const body = lines.slice(1).filter((l) => !l.startsWith('> ')).join('\n')
        const notes = lines.filter((l) => l.startsWith('> ')).map((l) => l.slice(2)).join(' ')
        return (
          <li key={i} style={{ width: '100%', maxWidth: 672, margin: '0 auto' }}>
            <section style={col(0, { justifyContent: i === 0 ? 'center' : undefined, minHeight: 208, aspectRatio: wide ? '16 / 9' : undefined, padding: wide ? 32 : 20, borderRadius: radius('small'), border: `1px solid ${c('border')}`, backgroundColor: c('bg') })} {...meta('slide', { opening: i === 0 })}>
              <h3 style={{ marginBottom: 12, color: i === 0 ? undefined : c('accent-text'), ...text(i === 0 ? 'title-md' : 'heading-dialog') }}>{lines[0].slice(2)}</h3>
              <Markdown source={body} />
            </section>
            {notes && (
              <p style={{ marginTop: 6, padding: '0 4px', color: c('muted'), ...text('label-regular') }}>
                <span style={{ fontWeight: text('label-medium').fontWeight }}>{t('file.notes')}:</span> {notes}
              </p>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** Stand-in for the three.js view: the sample name tag, drawn once. In the app it turns with a drag or the arrow keys. */
function Model3d({ name, gaps, onFix }: { name: string; gaps: boolean; onFix?: () => void }) {
  const { t } = useApp()
  const ink = { stroke: c('model3d-ink'), strokeWidth: 1.5, strokeLinejoin: 'round' as const }
  return (
    <div style={col(0, { height: '100%' })}>
      <div role="img" aria-label={t('file.modelLabel', { name })} style={{ flex: 1, minHeight: 0, display: 'grid', placeItems: 'center', backgroundColor: c('surface-2') }} {...meta('3d view')}>
        <svg viewBox="0 0 400 260" style={{ width: '82%', maxWidth: 520 }}>
          <path d="M30 150 L250 50 L370 110 L150 220Z" fill={c('model3d-light')} {...ink} />
          <path d="M30 150 L150 220 V234 L30 164Z" fill={c('model3d-normal')} {...ink} />
          <path d="M150 220 L370 110 V124 L150 234Z" fill={c('model3d-dark')} {...ink} />
          <path d="M62 151 L86 140 L102 149 L78 160Z" fill={c('surface-2')} {...ink} />
          <g transform="matrix(0.9 -0.41 0.86 0.47 132 158)">
            <text x="0" y="5" fontSize="62" fontWeight="700" fill={c('model3d-dark')} stroke={c('model3d-ink')} strokeWidth="1.5">BIN</text>
            <text x="3" y="0" fontSize="62" fontWeight="700" fill={c('model3d-light')} stroke={c('model3d-ink')} strokeWidth="1.5">BIN</text>
          </g>
        </svg>
      </div>
      <div style={{ padding: '12px 16px', color: c('muted'), ...text('label-regular') }}>
        <p>{t('file.size', { size: '70 × 25 × 5' })}</p>
        {gaps && (
          <div style={row(12, { justifyContent: 'space-between', marginTop: 4 })}>
            <p role="alert" style={{ color: c('danger') }}>{t('file.gaps')}</p>
            <Button onClick={onFix}>{t('file.fix')}</Button>
          </div>
        )}
      </div>
    </div>
  )
}
