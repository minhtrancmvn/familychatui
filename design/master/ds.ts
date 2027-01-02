import './fonts.css'
import './app.css'
import type { CSSProperties } from 'react'

/** Colour token, e.g. c('accent-strong') -> var(--familychatui-color-accent-strong). Names are the app's (globals.css). */
export const c = (name: string) => `var(--familychatui-color-${name})`
export const radius = (name: 'tail' | 'small' | 'medium' | 'large' | 'bubble' | 'composer' | 'full') => `var(--familychatui-radius-${name})`
export const space = (name: string) => `var(--familychatui-spacing-${name})`
export const shadow = (name: 'small' | 'menu' | 'picker' | 'dialog') => `var(--familychatui-shadow-${name})`

/** Typography token -> CSS. Names follow tokens.json, e.g. text('label-medium'). */
export const text = (name: string): CSSProperties => {
  const b = `--familychatui-typography-${name}`
  return {
    fontFamily: `var(${b}-font-family), ${name.startsWith('code') ? 'ui-monospace, Menlo, monospace' : 'system-ui, sans-serif'}`,
    fontWeight: `var(${b}-font-weight)` as unknown as number,
    fontSize: `var(${b}-font-size)`,
    lineHeight: `var(${b}-line-height)`,
    letterSpacing: `var(${b}-letter-spacing)`,
  }
}

/** Metadata the inspector reads to show the component's name and variant. */
export const meta = (component: string, variant: Record<string, string | boolean | number> = {}) => ({
  'data-component': component,
  'data-variant': JSON.stringify(variant),
})

/** Token colour with alpha, e.g. alpha(c('accent'), 0.5) */
export const alpha = (color: string, a: number) => `color-mix(in srgb, ${color} ${Math.round(a * 100)}%, transparent)`

const assets = import.meta.glob(['../assets/**/*.svg', '../assets/**/*.png'], { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** URL of an image in design/assets, e.g. asset('models/openai.svg'). */
export const asset = (name: string) => assets[`../assets/${name}`] ?? ''

/** Motion recipes from tokens.json (motion.transition). */
export type Motion = 'press' | 'panel' | 'toggle' | 'shake' | 'spin' | 'typing'
const recipe = (name: Motion) => `var(--familychatui-motion-transition-${name})`
/** CSS `transition` for some properties with a motion recipe: transition('panel', 'transform'). */
export const transition = (name: Motion, ...props: string[]) => props.map((p) => `${p} ${recipe(name)}`).join(', ')
/** Marks an element with its motion recipe; the inspector shows it with its code. */
export const motion = (name: Motion) => ({ 'data-motion': name })

/** A row or column of things, for layout. */
export const row = (gap = 0, more?: CSSProperties): CSSProperties => ({ display: 'flex', alignItems: 'center', gap, ...more })
export const col = (gap = 0, more?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...more })
/** One line, cut with an ellipsis. */
export const oneLine: CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }

/** Resting and hover background of something pressable: {...press('surface', 'surface-2')} beside its style. */
export const press = (rest: string | null, hover: string, style: CSSProperties = {}) => ({
  className: 'fc-press',
  style: { '--rest': rest ? c(rest) : 'transparent', '--hover': c(hover), ...style } as CSSProperties,
})
