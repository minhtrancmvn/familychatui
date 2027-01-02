# Example screens (Welcome, Home)

**Code:** `screens/Example.tsx`; canvas frames in `screens/frames.tsx`; prototype `prototypes/index.tsx` (entry *Welcome and Home*); flow `welcome` in `flows.ts`. This is the pattern for developer notes: every frame carries a note like this one (shown in the studio's spec panel and served to agents by the studio's frame links).

## Layout
Page 390 wide, `background-50`, padding 64 / 24 / 40. Welcome: logo mark 64 (`primary-light`, 2px `primary-normal` ring), title `mobile-heading-h1`, text `mobile-body-normal-regular` in `text-disabled`; **Get started** pinned to the bottom. Home: title, a card (`radius-medium`, shadow `card`) with the actions, **Back to welcome**.
Button: 48 tall, radius `small`, label `mobile-body-normal-medium`; filled `primary-normal` or outlined.

## Behaviour
- **Get started** opens Home; **Back to welcome** returns.
- **Show message** shows a success toast "Saved.".
- **Delete data** asks "Delete data?" (Delete, Cancel); Delete shows "Data deleted." (success) or, with the player scenario **Delete** = Fails, "Could not delete. Try again." (error).

## API (expected)
`DELETE /data` → 204 | 500 `{ error }`.

## Acceptance criteria
1. Get started always opens Home.
2. Delete never deletes without the confirmation dialog.

## Implementation
One section per target in `studio.json` (remove the ones the project does not ship on).

**React / Next.js:** a page with a `<main>` column; buttons are `<button>` with the tokens from `tokens.css` (or the Tailwind theme); the dialog is a `<dialog>` (or the app's modal) with focus trapped; the toast an `aria-live="polite"` region. In Next.js the screen is a client component (`'use client'`) because of the dialog state.

**React Native:** `SafeAreaView` + `View` column; buttons `Pressable` with `{ ...typography.<style> }` and `radius.small` from `tokens.native.ts`; dialog `Modal` (transparent, fade); toast an absolutely positioned `View` animated with `motion.toast`.

**Flutter:** `Scaffold` + `Column`; button `FilledButton` / `OutlinedButton` with `shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(<Prefix>Radius.small))`; dialog `showDialog` + `AlertDialog`; toast `ScaffoldMessenger.showSnackBar`. Token names are in `generated/tokens.dart`.
