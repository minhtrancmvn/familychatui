// The reply text styles (`.md` in globals.css) over a small subset of Markdown, enough for the sample chats.
import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { fileFrom, type ReplyFile } from '../data/files'
import { c, meta, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { FileCard } from './FileCard'
import { Icon } from './Icon'

function inline(s: string): ReactNode {
  return s.split(/(\*\*.+?\*\*|`.+?`)/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i} style={{ fontWeight: text('message-strong').fontWeight }}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`')) return <code key={i} style={{ padding: '1px 5px', borderRadius: radius('tail'), backgroundColor: c('surface-3'), ...text('code-inline') }}>{part.slice(1, -1)}</code>
    return <Fragment key={i}>{part}</Fragment>
  })
}

const KEYWORD = /^(const|let|function|return|import|from|def|if|for|print)$/
/** github-dark colours for the code samples. */
export function Code({ code }: { code: string }) {
  const parts = code.split(/(\/\/.*|"[^"\n]*"|'[^'\n]*'|<\/?[a-z][\w]*|\b[A-Za-z_]\w*\b)/)
  const colour = (p: string) => (p.startsWith('//') ? 'code-comment' : /^["']/.test(p) ? 'code-string' : p.startsWith('<') ? 'code-name' : KEYWORD.test(p) ? 'code-keyword' : null)
  return <>{parts.map((p, i) => (colour(p) ? <span key={i} style={{ color: c(colour(p)!) }}>{p}</span> : p))}</>
}

export interface CodeBlockProps {
  lang: string
  code: string
}
/** Code without a file name: always dark, in both themes, with its language and Copy. */
export function CodeBlock({ lang, code }: CodeBlockProps) {
  const { t } = useApp()
  return (
    <div style={{ margin: '12px 0', overflow: 'hidden', borderRadius: radius('medium'), backgroundColor: c('code-bg') }} {...meta('code block', { lang })}>
      <div style={row(0, { justifyContent: 'space-between', padding: '6px 12px', backgroundColor: c('code-header'), color: c('code-muted'), ...text('caption-regular') })}>
        <span style={text('code-id')}>{lang}</span>
        <span style={row(6)}>
          <Icon name="copy" size={14} />
          {t('copy')}
        </span>
      </div>
      <pre className="fc-scroll" style={{ overflowX: 'auto', padding: '14px 16px', color: c('code-text'), ...text('code-block') }}>
        <Code code={code} />
      </pre>
    </div>
  )
}

export interface MarkdownProps {
  source: string
  /** Still being written: a caret follows the last words. */
  streaming?: boolean
  /** Opens a file of the reply. Without it files stay code blocks. */
  onOpenFile?: (file: ReplyFile) => void
  openFile?: string
}
/** A reply's text: 15px, 1.65 line height, headings and lists close together. */
export function Markdown({ source, streaming, onOpenFile, openFile }: MarkdownProps) {
  const blocks = source.split('\n\n')
  // Fences may hold blank lines: join them back.
  const joined: string[] = []
  for (const b of blocks) {
    const open = joined.length > 0 && (joined[joined.length - 1].match(/^```/gm)?.length ?? 0) % 2 === 1
    if (open) joined[joined.length - 1] += `\n\n${b}`
    else joined.push(b)
  }
  const gap = (i: number): CSSProperties => ({ marginTop: i === 0 ? 0 : 10 })
  return (
    <div style={{ overflowWrap: 'anywhere', ...text('message-regular') }} {...meta('markdown', { streaming: !!streaming })}>
      {joined.map((b, i) => {
        const caret = streaming && i === joined.length - 1 ? <span className="fc-caret" /> : null
        const fence = b.match(/^```(\w+)(?: ([^\n]+))?\n([\s\S]*?)(?:\n```)?$/)
        if (fence) {
          const [, lang, name, body] = fence
          return name && onOpenFile ? <FileCard key={i} file={fileFrom(name, body)} writing={streaming && !b.endsWith('```')} open={openFile === name} onOpen={onOpenFile} /> : <CodeBlock key={i} lang={lang} code={body} />
        }
        const heading = b.match(/^(#{1,3}) (.*)$/)
        if (heading) return <h3 key={i} style={{ marginTop: i === 0 ? 0 : 18, marginBottom: 7, ...text(heading[1] === '#' ? 'heading-dialog' : 'message-heading') }}>{inline(heading[2])}</h3>
        const lines = b.split('\n')
        if (lines.every((l) => l.startsWith('- ')))
          return (
            <ul key={i} style={{ ...gap(i), paddingLeft: 21, listStyle: 'disc' }}>
              {lines.map((l, n) => <li key={n} style={{ margin: '3px 0' }}>{inline(l.slice(2))}{n === lines.length - 1 && caret}</li>)}
            </ul>
          )
        if (lines.every((l) => /^\d+\. /.test(l)))
          return (
            <ol key={i} style={{ ...gap(i), paddingLeft: 21, listStyle: 'decimal' }}>
              {lines.map((l, n) => <li key={n} style={{ margin: '3px 0' }}>{inline(l.replace(/^\d+\. /, ''))}</li>)}
            </ol>
          )
        if (lines[0].startsWith('|')) {
          const cells = lines.filter((_, n) => n !== 1).map((l) => l.slice(1, -1).split('|').map((x) => x.trim()))
          return <DataTable key={i} rows={cells} style={gap(i)} />
        }
        return (
          <p key={i} style={{ ...gap(i), whiteSpace: 'pre-line' }}>
            {inline(b)}
            {caret}
          </p>
        )
      })}
    </div>
  )
}

/** Table in a reply or an open CSV. Wider than its space, it scrolls sideways. */
export function DataTable({ rows, style }: { rows: string[][]; style?: CSSProperties }) {
  const cell: CSSProperties = { border: `1px solid ${c('border')}`, padding: '6px 12px', textAlign: 'left', verticalAlign: 'top' }
  return (
    <div className="fc-scroll" style={{ overflowX: 'auto', overflowWrap: 'normal', ...style }} {...meta('table', { columns: rows[0].length })}>
      <table style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>{rows[0].map((h, i) => <th key={i} style={{ ...cell, fontWeight: text('label-semibold').fontWeight, backgroundColor: c('surface-3') }}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.slice(1).map((r, n) => <tr key={n}>{r.map((v, i) => <td key={i} style={cell}>{v}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  )
}
