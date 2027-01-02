# Login

**Code:** `src/app/login/page.tsx`. Design: `screens/Login.tsx`. One family password unlocks the app on a device; who is writing comes next (Profiles).

## Layout
Full height, `accent-soft` at the top fading to `bg`. Padding 16. The language switch is top right. In the middle, 384 wide at most: logo 56, name (`title / md`), one line (`label / regular`, `muted`), then a card (`surface`, `border`, corner `large`, padding 20, shadow `small`) with the field (48 tall, corner `medium`, eye button inside on the right), the **Unlock chats** button (large, full width) and "You stay signed in on this device." Google's notice is under the card, and only when reCAPTCHA is on. Phone and desktop are the same.

## Behaviour
- **Unlock chats** is disabled until something is typed. Enter submits.
- The eye shows or hides the password and keeps the focus in the field.
- Wrong password: a red border, "That password isn't right. Try again.", and the field is emptied.
- Too many tries: "Too many tries. Wait 30s and try again." with the seconds from the server.
- Security check failed or not loaded: its own sentence; the password stays.
- The language switch changes this screen and the profile screen on this device. It doesn't change anyone's own language.
- A device that is already unlocked never sees this screen.

## API (expected)
- `GET /api/login` → `{ siteKey }`, null when reCAPTCHA is off.
- `POST /api/login` `{ password, captcha? }` → 200 and the session cookie | 401 `wrong-password` | 403 `captcha` | 429 `wait` + `retryAfter` (seconds).

## Acceptance criteria
1. The right password opens Profiles and the device stays unlocked after the browser closes.
2. A wrong password, a wait and a failed security check each show a different sentence, read out by screen readers.
3. The password never appears in the address bar, in analytics or in logs.
4. Everything fits at 320 wide and in landscape, in both languages.

## Implementation
**Next.js:** client component, already built. The field is `type="password"` with `autoComplete="current-password"`. The error is `role="alert"` and the field gets `aria-invalid`. Text comes from `useT()` (`login.*`).
