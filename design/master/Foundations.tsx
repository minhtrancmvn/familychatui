// Design foundations (colours, type, spacing, radius, shadows, motion), drawn from tokens.json.
// Every swatch and sample carries data-component so the inspector shows the token and its code.
import type { ReactNode } from 'react'
import type { FrameDef } from '@studio/types'
import records from '../generated/tokens.index.json'
import { c, col, meta, radius, row, text } from './ds'

interface Rec {
  path: string
  type: string
  cssVar: string
  value: unknown
  tailwind?: string
}
interface Typo {
  fontFamily: string
  fontWeight: number
  fontSize: string
  lineHeight: string
  letterSpacing: string
}
const all = records as unknown as Rec[]
const under = (prefix: string) => all.filter((r) => r.path.startsWith(`${prefix}/`))
const last = (r: Rec) => r.path.split('/').slice(1).join(' / ')
const token = (r: Rec) => meta(r.path, { token: r.path })

function Board({ title, intro, width, children }: { title: string; intro: string; width: number; children: ReactNode }) {
  return (
    <div className="fc" style={col(40, { width, padding: 64, backgroundColor: c('bg'), color: c('text') })}>
      <header style={col(8, { paddingBottom: 24, borderBottom: `1px solid ${c('border')}` })}>
        <h1 style={text('title-xl')}>{title}</h1>
        <p style={{ maxWidth: 720, color: c('muted'), ...text('lead-regular') }}>{intro}</p>
      </header>
      {children}
    </div>
  )
}
function Group({ name, note, columns, children }: { name: string; note?: string; columns: number; children: ReactNode }) {
  return (
    <section style={col(16)}>
      <div>
        <h2 style={text('heading-section')}>{name}</h2>
        {note && <p style={{ color: c('muted'), ...text('label-regular') }}>{note}</p>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 16 }}>{children}</div>
    </section>
  )
}
function Swatch({ r, name }: { r: Rec; name: string }) {
  return (
    <div style={col(6, { minWidth: 0 })}>
      <div {...token(r)} style={{ height: 64, borderRadius: radius('medium'), border: `1px solid ${c('border')}`, backgroundColor: `var(${r.cssVar})` }} />
      <span style={text('caption-medium')}>{name}</span>
      <span style={{ color: c('muted'), ...text('code-id') }}>{String(r.value)}</span>
    </div>
  )
}

const USE: Record<string, string> = {
  bg: 'The page',
  sidebar: 'Sidebar and drawer',
  surface: 'Cards, fields, menus, dialogs',
  'surface-2': 'Hover, filled search, queued messages',
  'surface-3': 'Current row, switch that is off',
  border: 'Every line',
  text: 'Words',
  muted: 'Help, labels, quiet icons',
  accent: 'Fills without words: Send, switches, rings. Never under white text',
  'accent-hover': 'Hover of accent',
  'accent-strong': 'Buttons with white words (4.66:1)',
  'accent-strong-hover': 'Hover of accent-strong',
  'accent-soft': 'Tint of the chosen card',
  'accent-text': 'Orange words and icons on a surface',
  'accent-fg': 'Words and icons on orange',
  'bubble-user': 'What a person wrote',
  'bubble-user-fg': 'Words in that bubble',
  'bubble-bot': 'What a model wrote',
  danger: 'Errors, deleting',
  chart: 'Bars of the usage chart',
  overlay: 'Behind dialogs and the drawer',
}
function Colours() {
  const themed = all.filter((r) => r.type === 'color' && r.path.split('/').length === 2)
  const dark = (r: Rec) => all.find((d) => d.path === r.path.replace('color/', 'color/dark/'))!
  const half = (r: Rec, name: string) => (
    <div style={row(10)}>
      <div {...token(r)} style={{ width: 72, height: 40, flexShrink: 0, borderRadius: radius('small'), border: `1px solid ${c('border')}`, backgroundColor: `var(${r.cssVar})` }} />
      <span style={{ color: c('muted'), ...text('code-id') }}>{name}</span>
    </div>
  )
  return (
    <Board title="Colour" intro="The app's own names, from globals.css. A dark theme swaps the value, never the name: a screen says surface and gets the right one." width={1100}>
      <section>
        {themed.map((r) => (
          <div key={r.path} style={{ display: 'grid', gridTemplateColumns: '190px 200px 200px 1fr', alignItems: 'center', gap: 16, padding: '8px 0', borderBottom: `1px solid ${c('border')}` }}>
            <span style={text('label-medium')}>{last(r)}</span>
            {half(r, String(r.value))}
            {half(dark(r), String(dark(r).value))}
            <span style={{ color: c('muted'), ...text('label-regular') }}>{USE[last(r)]}</span>
          </div>
        ))}
      </section>
      {[
        ['profile', 'Profile', 'The eight colours a person can pick.'],
        ['tile', 'Model tiles', 'Behind provider logos and initials.'],
        ['code', 'Code', 'Code blocks are dark in both themes.'],
        ['photo', 'Photo viewer', 'Solid black in both themes.'],
        ['model3d', '3D view', 'The three lit sides of a printed part and its edges.'],
      ].map(([g, name, note]) => (
        <Group key={g} name={name} note={note} columns={8}>
          {under(`color/${g}`).map((r) => (
            <Swatch key={r.path} r={r} name={r.path.split('/')[2]} />
          ))}
        </Group>
      ))}
    </Board>
  )
}

function Typography() {
  return (
    <Board title="Type" intro="Be Vietnam Pro with its Vietnamese letters, so every accent comes from one font. Geist Mono for code. Line heights leave room for stacked accents." width={1100}>
      <section>
        {all.filter((r) => r.type === 'typography').map((r) => {
          const v = r.value as Typo
          const name = r.path.split('/').slice(1).join('-')
          return (
            <div key={r.path} style={{ display: 'grid', gridTemplateColumns: '180px 1fr 280px', alignItems: 'center', gap: 24, padding: '14px 0', borderBottom: `1px solid ${c('border')}` }}>
              <span style={text('label-medium')}>{last(r)}</span>
              <span {...token(r)} style={{ whiteSpace: 'nowrap', overflow: 'hidden', ...text(name) }}>Cả nhà hỏi gì cũng được</span>
              <span style={{ textAlign: 'right', color: c('muted'), ...text('code-id') }}>
                {v.fontWeight} · {parseFloat(v.fontSize)}/{parseFloat(v.lineHeight)}
                {parseFloat(v.letterSpacing) ? ` · ${v.letterSpacing}` : ''}
              </span>
            </div>
          )
        })}
      </section>
    </Board>
  )
}

function Spacing() {
  return (
    <Board title="Spacing and sizes" intro="Steps of 4. Anything to tap is at least 44 on a phone. Page widths keep lines of text short on a wide screen." width={1260}>
      {[
        ['unit', 'Steps', 'Padding and gaps.'],
        ['tap', 'Tap targets', 'The smallest height of a button or row.'],
        ['layout', 'Layout', 'The header, and the widest each page gets.'],
      ].map(([g, name, note]) => (
        <Group key={g} name={name} note={note} columns={1}>
          {under(`spacing/${g}`).map((r) => (
            <div key={r.path} style={{ display: 'grid', gridTemplateColumns: '120px 60px 1fr', alignItems: 'center', gap: 16 }}>
              <span style={text('label-medium')}>{r.path.split('/')[2]}</span>
              <span style={{ color: c('muted'), ...text('code-id') }}>{String(r.value)}</span>
              <div {...token(r)} style={{ width: `var(${r.cssVar})`, maxWidth: '100%', height: 16, borderRadius: radius('tail'), backgroundColor: c('accent') }} />
            </div>
          ))}
        </Group>
      ))}
    </Board>
  )
}

const RADIUS_USE: Record<string, string> = { tail: 'The bubble corner next to its speaker', small: 'Rows, menu items', medium: 'Fields, buttons, menus', large: 'Cards, dialogs', bubble: 'Messages', composer: 'The message box', full: 'Chips, switches, Send' }
const SHADOW_USE: Record<string, string> = { small: 'Login card, message box', menu: 'Small menus', picker: 'Model list', dialog: 'Dialogs, the drawer' }
function RadiusAndShadow() {
  return (
    <Board title="Corners and shadows" intro="Cards on a page have a line and no shadow. Shadows are for what floats over it." width={1100}>
      <Group name="Corners" columns={4}>
        {under('radius').map((r) => (
          <div key={r.path} style={col(6)}>
            <div {...token(r)} style={{ height: 88, borderRadius: `var(${r.cssVar})`, border: `1px solid ${c('accent')}`, backgroundColor: c('accent-soft') }} />
            <span style={text('label-medium')}>{last(r)} · {r.path.endsWith('full') ? 'round' : String(r.value)}</span>
            <span style={{ color: c('muted'), ...text('caption-regular') }}>{RADIUS_USE[last(r)]}</span>
          </div>
        ))}
      </Group>
      <Group name="Shadows" columns={4}>
        {under('shadow').map((r) => (
          <div key={r.path} style={col(16, { paddingBottom: 16 })}>
            <div {...token(r)} style={{ height: 88, borderRadius: radius('medium'), backgroundColor: c('surface'), boxShadow: `var(${r.cssVar})` }} />
            <div>
              <div style={text('label-medium')}>{last(r)}</div>
              <div style={{ color: c('muted'), ...text('caption-regular') }}>{SHADOW_USE[last(r)]}</div>
            </div>
          </div>
        ))}
      </Group>
    </Board>
  )
}

const MOTION_USE: Record<string, string> = { press: 'Hover and press: the colour changes and the button shrinks to 97%', panel: 'The sidebar and the phone drawer slide', toggle: 'The switch knob slides', shake: 'The dots of a wrong PIN shake once', spin: 'The loading ring, one turn', typing: 'Three dots while a model thinks, each 150 ms after the last' }
function Motion() {
  return (
    <Board title="Motion" intro="Short, and only as feedback. With reduced motion on, nothing moves." width={1100}>
      <section>
        {under('motion/transition').map((r) => {
          const v = r.value as { duration: string; easing: string }
          const name = r.path.split('/')[2]
          return (
            <div key={r.path} {...token(r)} data-motion={name} style={{ display: 'grid', gridTemplateColumns: '120px 90px 280px 1fr', gap: 16, padding: '14px 0', borderBottom: `1px solid ${c('border')}`, ...text('label-regular') }}>
              <span style={text('label-medium')}>{name}</span>
              <span style={{ color: c('muted'), ...text('code-id') }}>{v.duration}</span>
              <span style={{ color: c('muted'), ...text('code-id') }}>{v.easing}</span>
              <span>{MOTION_USE[name]}</span>
            </div>
          )
        })}
      </section>
    </Board>
  )
}

const page = 'Foundations'
export const foundationFrames: FrameDef[] = [
  { id: 'foundations-colour', title: 'Colour', group: page, page, width: 1100, height: 2650, notes: 'Every colour token, light and dark, with what it is for. Source in the app: `src/app/globals.css`. Select a swatch for its code.', render: () => <Colours /> },
  { id: 'foundations-type', title: 'Type', group: page, page, width: 1100, height: 1532, notes: 'Every text style. The same styles serve phone and desktop; only page titles step up (title / lg to title / xl, title / md to title / lg).', render: () => <Typography /> },
  { id: 'foundations-spacing', title: 'Spacing and sizes', group: page, page, width: 1260, height: 1113, notes: 'Steps, tap targets and page widths.', render: () => <Spacing /> },
  { id: 'foundations-radius-shadow', title: 'Corners and shadows', group: page, page, width: 1100, height: 829, notes: 'Corner radius and shadow tokens, and where each is used.', render: () => <RadiusAndShadow /> },
  { id: 'foundations-motion', title: 'Motion', group: page, page, width: 1100, height: 579, notes: 'Motion recipes. Layers that move carry the recipe name, and the inspector shows its code.', render: () => <Motion /> },
]
