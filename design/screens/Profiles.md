# Profiles

**Code:** `src/app/profiles/page.tsx`, `src/components/pin-pad.tsx`, `src/components/profile-editor.tsx`. Design: `screens/Profiles.tsx`, `components/Profiles.tsx`. "Who's chatting?" after unlocking, and where people are added, changed and deleted.

## Layout
Centred column, padding 48 / 24. Small logo and name, title (`title / lg`, desktop `title / xl`), then the people: avatar 104 and name, 112 wide (desktop 128), wrapping, gaps 20 across and 32 down (desktop 40 and 32). A profile with a PIN has a lock badge (28) at the bottom right. Last comes a dashed **Add profile** tile, until there are 8 people. Below: **Manage profiles**, then **Log out of this device**.

The PIN pad and the editor are dialogs: a sheet from the bottom on a phone, a 448 card on desktop.

## Behaviour
- A tap opens New chat as that person, or asks for the PIN first.
- PIN: the fourth digit checks at once. Wrong: the dots shake, empty and say so. Too many tries: wait with a countdown. A keyboard works too.
- **Manage profiles** puts a pencil on every avatar; **Done** leaves. Editing asks for that profile's PIN. The admin's PIN works for everyone and also allows deleting.
- **Add profile** asks for the admin's PIN when the admin has one.
- Editor: name, emoji, colour, language, and **Require PIN** with a four-digit field. **Save profile** is disabled without a name or with a half-typed PIN.
- Deleting asks first, because the person's chats go too. The admin's profile can't be deleted.
- A fresh app has nobody: "Add a profile for each person in the family." The first person becomes the admin.

## API (expected)
- `GET /api/session` → `{ unlocked, profileId, profiles, settings, chats }`.
- `POST /api/session/profile` `{ profileId, pin? }` → `{ ok, profile, chats }` | 401 `wrong-pin` | 429 `wait`.
- `POST /api/profiles/[id]/pin` `{ pin }` → `{ ok, rights: 'self' | 'admin' }` | 429 `wait`.
- `POST /api/profiles` → the profile | 400 | 409 `too-many-profiles`.
- `PATCH /api/profiles/[id]` → the profile | 403 `forbidden`.
- `DELETE /api/profiles/[id]` → `{ ok }` | 403 `admin-only` | 409 `admin-profile`, `last-profile`.
- `POST /api/logout` → `{ ok }`.

## Acceptance criteria
1. A profile with a PIN never opens without it.
2. Only the admin's PIN brings up **Delete profile**, and never on the admin's own profile.
3. The PIN is never sent back by the server: a profile only says that it has one.
4. With 8 people the Add tile is gone.
5. Names with Vietnamese accents show whole, or end with an ellipsis.

## Implementation
**Next.js:** client page, already built. Dialogs trap the focus and give it back. The dots are announced as "2 of 4 digits entered". Rights are checked on the server (`src/server/pin.ts`), not by hiding a button.
