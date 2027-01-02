// The app's own words and model catalog, copied from src/ by scripts/design-sync.mjs (never edit app.json by hand).
import app from './app.json'

export type Lang = 'en' | 'vi'
export type CopyKey = keyof typeof app.copy.en
export const copy = app.copy as Record<Lang, Record<CopyKey, string>>

export interface Model {
  id: string
  name: string
  description: Record<Lang, string>
  logo?: string
  auto?: boolean
  image?: boolean
  search: boolean
  vision: boolean
  initials: string
  color: string
  tags: string[]
  via: string
}
export const MODELS = app.models as Model[]
export const getModel = (id: string) => MODELS.find((m) => m.id === id) ?? MODELS[0]
export const DEFAULT_MODEL_ID = app.defaultModelId
export const HIDDEN_MODEL_IDS = app.hiddenModelIds
export const APP_NAME = 'familychatui'
export const APP_VERSION = app.version
export const RETENTION_DAYS = 90
