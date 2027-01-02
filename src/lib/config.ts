/** Display name of the app. Change freely. */
export const APP_NAME = "familychatui";

/** package.json's version, set at build time by next.config.ts. Shown in Settings. */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "";

/**
 * Google Tag Manager container from NEXT_PUBLIC_GTM_ID at build time (CI sets it from the GTM_ID
 * repository variable). Empty = no Tag Manager. Loaded in production builds only. Whatever tags the
 * container runs can see these pages, so don't add session-replay or "capture page text" tags: they
 * would send family chats to third parties.
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";

/** reCAPTCHA v3 action name for the family password; the server checks Google's verdict carries it. */
export const RECAPTCHA_ACTION = "login";

/**
 * The desktop layout, the same rule as the `md:` variant in globals.css (change both together): wide
 * AND tall enough, so a phone on its side still gets the phone layout.
 */
export const DESKTOP_MEDIA = "(min-width: 48rem) and (min-height: 32rem)";

/** Longest "About me" note, which goes along with every message. */
export const MAX_ABOUT_CHARS = 1000;

/** Most characters sent to the voice service at once (it refuses somewhere between 200 and 250); longer replies are read piece by piece. */
export const SPEECH_CHARS = 190;

/** Chats with no new message for this many days are deleted, unless kept forever. */
export const CHAT_RETENTION_DAYS = 90;

/** localStorage key for this device's preferences (theme, Enter-to-send, last language). */
export const STORAGE_KEY = "familychatui-device";

/** Older localStorage keys, removed on load. */
export const LEGACY_STORAGE_KEYS = ["familychatui-prototype-v1"];
