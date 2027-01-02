# Settings

**Code:** `src/app/(app)/settings/page.tsx`, `src/components/usage.tsx`. Design: `screens/Settings.tsx`, `components/Usage.tsx`. Family settings for the admin, then each person's and each device's own.

## Layout
Shell with the title in the header. One column of cards, 672 at most, 16 apart; padding 16 (desktop 20), corner `large`, line `border`. In order: default model, visible models, family usage (these three for the admin), appearance, chat, your profile, about me, family password (admin), chat history, this device. The version is at the end. Everyone else sees one card in place of the admin's: who manages the models and the password.

## Behaviour
- Choices and switches save at once. Forms have their own button and answer next to it, never in a toast.
- The default model can't be hidden, and at least one model stays visible.
- Usage: 7, 30 or 90 days; messages, failed replies, pictures, active people; a bar per day; replies by model; common errors. Pointing at a bar or using the arrow keys reads its day. **Show as table** gives the same numbers as text. Nobody is named.
- Theme and **Press Enter to send** belong to the device. Language belongs to the person.
- **About me** is read by the AI in every new message, 1000 letters at most. Only its owner can see it.
- Changing the family password signs out every other device.
- **Delete chats** says how many first and asks. Pinned chats stay.
- **Log out** asks first and says that chats are kept.

## API (expected)
- `PUT /api/settings` `{ defaultModelId?, hiddenModelIds? }` (admin) → `{ settings }`.
- `GET /api/usage?days=7|30|90&tz=` (admin) → totals, days, models, errors.
- `GET` and `PUT /api/profile/about` `{ about }` | 400 `bad-about`.
- `PUT /api/family-password` `{ current, next }` (admin) → `{ ok }` | 403 `wrong-password` | 400 `too-short`, `same-password` | 429 `wait`.
- `POST /api/chats/cleanup` `{ olderThanDays }` (null for all) → `{ deleted }`.
- `PATCH /api/profiles/[id]`, `POST /api/logout`.

## Acceptance criteria
1. A member can't see or call anything that is the admin's.
2. Every destructive button says what it deletes, and asks first.
3. **Change password** is off until the new one is at least 8 long and typed twice the same.
4. The usage chart can be read without colour and without a mouse.
5. About me is never in the list of profiles or in analytics.

## Implementation
**Next.js:** client page, already built. Device choices live in localStorage (`src/lib/store.ts`), the rest on the server. Admin routes check the profile with `requireAdmin`.
