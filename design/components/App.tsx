// The frame every screen is drawn in: device size, theme, language, and the state the screens share.
// On the canvas the state is what the frame asks for; in the prototype player it lives in the session, so a chat
// started on one screen is there on the next.
import { createContext, useContext, useState, type CSSProperties, type ReactNode } from 'react'
import { useScreen, type ScreenApi } from '@studio/proto/screen'
import { initialState, type AppState } from '../data/family'
import { copy, type CopyKey, type Lang } from '../data/app'
import { c, meta, text } from '../master/ds'

export type Device = 'phone' | 'desktop'
export type ScreenName = 'login' | 'profiles' | 'new-chat' | 'chat' | 'explore' | 'settings'

interface AppContextValue {
  state: AppState
  set: (patch: Partial<AppState>) => void
  device: Device
  /** The desktop layout (the app's `md:`: at least 768 wide and 512 tall). */
  wide: boolean
  lang: Lang
  t: (key: CopyKey, vars?: Record<string, string | number>) => string
  go: (screen: ScreenName) => void
  ui: ScreenApi
  /** The frame itself: dialogs are drawn into it, so they cover the whole screen from wherever they open. */
  root: HTMLElement | null
}
const AppContext = createContext<AppContextValue | null>(null)
export function useApp() {
  const app = useContext(AppContext)
  if (!app) throw new Error('useApp: draw this inside <App>')
  return app
}

export interface AppProps {
  device: Device
  /** Start values that differ from the default family, e.g. { lang: 'vi' } or { theme: 'dark' }. */
  state?: Partial<AppState>
  /** On the canvas: as tall as its content, so a long screen shows whole. In the player it scrolls. */
  grow?: boolean
  style?: CSSProperties
  children: ReactNode
}

const COLOURS = ['bg', 'sidebar', 'surface', 'surface-2', 'surface-3', 'border', 'text', 'muted', 'accent', 'accent-hover', 'accent-strong', 'accent-strong-hover', 'accent-soft', 'accent-text', 'accent-fg', 'bubble-user', 'bubble-user-fg', 'bubble-bot', 'danger', 'chart', 'overlay']
/** The dark theme: every colour token takes the value of its `dark` twin inside this element. */
export const darkTheme = Object.fromEntries(COLOURS.map((n) => [`--familychatui-color-${n}`, c(`dark-${n}`)])) as CSSProperties

export function App({ device, state: start, grow, style, children }: AppProps) {
  const ui = useScreen()
  const [root, setRoot] = useState<HTMLElement | null>(null)
  const [own, setOwn] = useState<AppState>(() => (ui.live && (ui.session.app as AppState | undefined)) || { ...initialState, enterToSend: device === 'desktop', ...start })
  const set = (patch: Partial<AppState>) => {
    setOwn((now) => {
      const next = { ...((ui.live && (ui.session.app as AppState | undefined)) || now), ...patch }
      if (ui.live) ui.session.app = next
      return next
    })
    // Another screen may open in the same tap, before React runs the update above.
    if (ui.live) ui.session.app = { ...((ui.session.app as AppState | undefined) ?? own), ...patch }
  }
  const wide = device === 'desktop'
  const profile = own.profiles.find((p) => p.id === own.profileId)
  const lang = own.lang ?? profile?.language ?? 'en'
  const t = (key: CopyKey, vars: Record<string, string | number> = {}) => copy[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''))
  const go = (screen: ScreenName) => ui.go(`${device}.${screen}`)
  const width = wide ? 1440 : ui.live ? 440 : 390
  const height = wide ? 900 : ui.live ? 956 : 844
  return (
    <AppContext value={{ state: own, set, device, wide, lang, t, go, ui, root }}>
      <div
        ref={setRoot}
        className="fc"
        lang={lang}
        {...meta('app', { device, theme: own.theme, language: lang })}
        style={{ ...(own.theme === 'dark' ? darkTheme : {}), position: 'relative', overflow: 'hidden', width, ...(grow && !ui.live ? { minHeight: height } : { height }), display: 'flex', flexDirection: 'column', backgroundColor: c('bg'), color: c('text'), ...text('lead-regular'), ...style }}
      >
        {children}
      </div>
    </AppContext>
  )
}
