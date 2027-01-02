// Design foundations (colours, typography, spacing, radius, shadows), drawn from tokens.json.
// Every swatch and sample carries data-component so the inspector shows the token and its code.
import type { CSSProperties, ReactNode } from 'react'
import type { FrameDef } from '@studio/types'
import records from '../generated/tokens.index.json'

interface Rec {
  path: string
  type: string
  figma?: string
  cssVar: string
  value: unknown
  dart?: string
}
interface Typo {
  fontFamily: string
  fontWeight: number
  fontSize: string
  lineHeight: string
  textDecoration?: string
}
const all = records as unknown as Rec[]

const ink = 'var(--familychatui-color-text-normal)'
const muted = 'var(--familychatui-color-grey-600)'
const line = 'var(--familychatui-color-grey-100)'
const label: CSSProperties = { font: '500 12px/16px Roboto, sans-serif', color: muted }
const mono: CSSProperties = { font: '400 12px/16px ui-monospace, Menlo, monospace', color: muted }
const meta = (r: Rec) => ({ 'data-component': r.figma ?? r.path, 'data-variant': JSON.stringify({ token: r.path, ...(r.dart ? { flutter: r.dart } : {}) }) })

function Page({ title, intro, width, children }: { title: string; intro: string; width: number; children: ReactNode }) {
  return (
    <div style={{ width, padding: 64, background: 'var(--familychatui-color-background-50)', display: 'flex', flexDirection: 'column', gap: 40 }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 24, borderBottom: `1px solid ${line}` }}>
        <span style={{ font: '700 34px/40px Roboto, sans-serif', color: ink }}>{title}</span>
        <span style={{ font: '400 16px/24px Roboto, sans-serif', color: muted, maxWidth: 720 }}>{intro}</span>
      </header>
      {children}
    </div>
  )
}

function Group({ name, children, columns }: { name: string; children: ReactNode; columns?: number }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <span style={{ font: '700 16px/20px Roboto, sans-serif', color: ink }}>{name}</span>
      <div style={{ display: 'grid', gridTemplateColumns: columns ? `repeat(${columns}, minmax(0, 1fr))` : 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>{children}</div>
    </section>
  )
}

const title = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())

// ---------- colours ----------
function Colours() {
  const colours = all.filter((r) => r.type === 'color')
  const groups = new Map<string, Rec[]>()
  for (const r of colours) {
    const parts = r.path.split('/')
    const g = parts[1] === 'aux' && parts.length > 3 ? `aux / ${parts[2]}` : parts[1]
    groups.set(g, [...(groups.get(g) ?? []), r])
  }
  return (
    <Page title="Colour" intro="Every colour token in the Familychatui design system. Click a swatch to see its token name and the Flutter, CSS and Tailwind code." width={1400}>
      {[...groups].map(([g, list]) => (
        <Group key={g} name={title(g.replace(/-/g, ' '))} columns={10}>
          {list.map((r) => (
            <div key={r.path} style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
              <div {...meta(r)} style={{ height: 72, borderRadius: 12, background: `var(${r.cssVar})`, boxShadow: `inset 0 0 0 1px ${line}` }} />
              <span style={{ font: '500 13px/16px Roboto, sans-serif', color: ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{(r.figma ?? r.path).split('/').slice(-1)[0]}</span>
              <span style={mono}>{String(r.value)}</span>
            </div>
          ))}
        </Group>
      ))}
    </Page>
  )
}

// ---------- typography ----------
function Typography({ platform }: { platform: 'desktop' | 'mobile' }) {
  const list = all.filter((r) => r.type === 'typography' && r.path.startsWith(`typography/${platform}/`))
  return (
    <Page title={`Typography · ${platform === 'desktop' ? 'Web' : 'Mobile'}`} intro={`Text styles for ${platform === 'desktop' ? 'the web app' : 'the Flutter app'}. Sizes and line heights in px; Flutter uses height = line height ÷ font size.`} width={1100}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {list.map((r) => {
          const v = r.value as Typo
          const size = parseFloat(v.fontSize)
          const lh = parseFloat(v.lineHeight)
          return (
            <div key={r.path} style={{ display: 'grid', gridTemplateColumns: '260px 1fr 220px', alignItems: 'center', gap: 24, padding: '20px 0', borderBottom: `1px solid ${line}` }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ font: '500 14px/20px Roboto, sans-serif', color: ink }}>{(r.figma ?? r.path).split('/').slice(1).join(' / ')}</span>
                <span style={mono}>{r.dart}</span>
              </div>
              <span
                {...meta(r)}
                style={{ fontFamily: `${v.fontFamily}, sans-serif`, fontWeight: v.fontWeight, fontSize: size, lineHeight: `${lh}px`, textDecoration: v.textDecoration && v.textDecoration !== 'none' ? v.textDecoration.toLowerCase() : undefined, color: ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                Your tagline goes here
              </span>
              <span style={{ ...label, textAlign: 'right' }}>
                {v.fontFamily} {v.fontWeight} · {size}/{lh} · height {+(lh / size).toFixed(3)}
              </span>
            </div>
          )
        })}
      </div>
    </Page>
  )
}

// ---------- spacing, radius, shadows ----------
function Spacing() {
  const groups = new Map<string, Rec[]>()
  for (const r of all.filter((x) => x.path.startsWith('spacing/'))) {
    const g = r.path.split('/')[1]
    groups.set(g, [...(groups.get(g) ?? []), r])
  }
  return (
    <Page title="Spacing" intro="Spacing tokens for padding, gaps and section rhythm. Semantic names are preferred in code; units map 1x = 4px." width={1100}>
      {[...groups].map(([g, list]) => (
        <Group key={g} name={title(g)} columns={1}>
          {list.map((r) => (
            <div key={r.path} style={{ display: 'grid', gridTemplateColumns: '220px 80px 1fr', alignItems: 'center', gap: 24 }}>
              <span style={{ font: '500 14px/20px Roboto, sans-serif', color: ink }}>{r.path.split('/').slice(1).join(' / ')}</span>
              <span style={mono}>{String(r.value)}</span>
              <div {...meta(r)} style={{ width: `var(${r.cssVar})`, height: 16, borderRadius: 4, background: 'var(--familychatui-color-secondary-light-active)', boxShadow: 'inset 0 0 0 1px var(--familychatui-color-secondary-normal)' }} />
            </div>
          ))}
        </Group>
      ))}
    </Page>
  )
}

function RadiusAndShadow() {
  const radii = all.filter((r) => r.path.startsWith('radius/'))
  const shadows = all.filter((r) => r.type === 'shadow')
  return (
    <Page title="Radius & elevation" intro="Corner radius and shadow tokens." width={1100}>
      <Group name="Radius" columns={4}>
        {radii.map((r) => (
          <div key={r.path} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div {...meta(r)} style={{ height: 120, borderRadius: `var(${r.cssVar})`, background: 'var(--familychatui-color-primary-light)', boxShadow: 'inset 0 0 0 1px var(--familychatui-color-primary-light-active)' }} />
            <span style={{ font: '500 13px/16px Roboto, sans-serif', color: ink }}>{r.path.split('/')[1]}</span>
            <span style={mono}>{String(r.value)}</span>
          </div>
        ))}
      </Group>
      <Group name="Shadows" columns={5}>
        {shadows.map((r) => (
          <div key={r.path} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 8 }}>
            <div {...meta(r)} style={{ height: 120, borderRadius: 12, background: 'var(--familychatui-color-background-50)', boxShadow: `var(${r.cssVar})` }} />
            <span style={{ font: '500 13px/16px Roboto, sans-serif', color: ink }}>{r.figma ?? r.path}</span>
          </div>
        ))}
      </Group>
    </Page>
  )
}

const page = 'Foundations'
export const foundationFrames: FrameDef[] = [
  { id: 'foundations-colour', title: 'Colour', group: page, page, notes: 'All colour tokens from tokens.json. Select a swatch for its token and code.', render: () => <Colours /> },
  { id: 'foundations-type-web', title: 'Typography · Web', group: page, page, notes: 'Desktop/web text styles.', render: () => <Typography platform="desktop" /> },
  { id: 'foundations-type-mobile', title: 'Typography · Mobile', group: page, page, notes: 'Mobile (Flutter) text styles. Flutter TextStyle.height = line height ÷ font size.', render: () => <Typography platform="mobile" /> },
  { id: 'foundations-spacing', title: 'Spacing', group: page, page, notes: 'Spacing tokens.', render: () => <Spacing /> },
  { id: 'foundations-radius-shadow', title: 'Radius & elevation', group: page, page, notes: 'Radius and shadow tokens.', render: () => <RadiusAndShadow /> },
]
