import type { IconName } from '../components/Icon'

export type FileKind = 'web' | 'doc' | 'slides' | 'table' | 'model' | 'code'
export interface ReplyFile {
  name: string
  kind: FileKind
  text: string
}
const KINDS: Record<string, FileKind> = { html: 'web', svg: 'web', md: 'doc', docx: 'doc', pdf: 'doc', pptx: 'slides', csv: 'table', tsv: 'table', stl: 'model', obj: 'model' }
export const fileFrom = (name: string, text: string): ReplyFile => ({ name, text, kind: KINDS[name.split('.').pop() ?? ''] ?? 'code' })
export const FILE_ICONS: Record<FileKind, IconName> = { web: 'globe', doc: 'file-text', slides: 'presentation', table: 'file-spreadsheet', model: 'box', code: 'code' }

/** The file called `name` in a reply's text. */
export function fileIn(reply: string, name: string): ReplyFile {
  const from = reply.indexOf(` ${name}\n`)
  return fileFrom(name, reply.slice(from + name.length + 2, reply.indexOf('\n```', from)))
}
