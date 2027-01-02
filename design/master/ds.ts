import './motion.css'
import type { CSSProperties } from 'react'

/** color token reference, e.g. c('primary-normal') -> var(--familychatui-color-primary-normal) */
export const c = (name: string) => `var(--familychatui-color-${name})`
export const radius = (name: 'small' | 'medium' | 'large' | 'xlarge') => `var(--familychatui-radius-${name})`
export const space = (name: string) => `var(--familychatui-spacing-${name})`
export const shadow = (name: 'icon' | 'dropdown' | 'card' | 'nav' | 'fab') => `var(--familychatui-shadow-${name})`

/** Typography token -> CSS. Names follow tokens.json, e.g. text('desktop-body-normal-medium'). */
export const text = (name: string): CSSProperties => {
  const b = `--familychatui-typography-${name}`
  return {
    fontFamily: `var(${b}-font-family), Roboto, sans-serif`,
    fontWeight: `var(${b}-font-weight)` as unknown as number,
    fontSize: `var(${b}-font-size)`,
    lineHeight: `var(${b}-line-height)`,
    letterSpacing: `var(${b}-letter-spacing)`,
  }
}

/** Metadata the inspector reads to show component name, variant and the Figma source. */
export const meta = (component: string, variant: Record<string, string | boolean | number>, figmaNodeId: string) => ({
  'data-component': component,
  'data-variant': JSON.stringify(variant),
  'data-figma': figmaNodeId,
})

/** Token color with alpha, e.g. alpha(c('primary-normal'), 0.5) */
export const alpha = (color: string, a: number) => `color-mix(in srgb, ${color} ${Math.round(a * 100)}%, transparent)`

const assets = import.meta.glob('../assets/*', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** URL of an imported Figma image asset by file name. */
export const asset = (name: string) => assets[`../assets/${name}`] ?? ''

/** Motion recipes from tokens.json (motion.transition), kebab-case. */
export type Motion = 'ripple' | 'state' | 'focus' | 'field-message' | 'toggle' | 'modal-enter' | 'modal-exit' | 'sheet-enter' | 'sheet-exit' | 'toast-enter' | 'toast-exit' | 'expand' | 'spin'
const recipe = (name: Motion) => `var(--familychatui-motion-transition-${name})`
/** CSS `transition` for some properties with a motion recipe: transition('press', 'transform'). */
export const transition = (name: Motion, ...props: string[]) => props.map((p) => `${p} ${recipe(name)}`).join(', ')
/** CSS `animation` with a recipe and keyframes from master/motion.css: animation('expand', 'familychatui-expand'). */
export const animation = (name: Motion, keyframes: string, extra = 'backwards') => `${keyframes} ${recipe(name)} ${extra}`
/** The time part of a recipe (duration + easing), e.g. for the prototype player's dialogs and toasts. */
export const motionTime = recipe
/** Marks an element with its motion recipe; the inspector shows it with Flutter / CSS code. */
export const motion = (name: Motion) => ({ 'data-motion': name })
