# New chat

**Code:** `src/app/(app)/page.tsx`, `src/components/composer.tsx`, `src/components/sidebar.tsx`, `src/components/app-shell.tsx`. Design: `screens/NewChat.tsx`. The first screen after picking a person.

## Layout
Inside the shell (sidebar 288 on desktop, a drawer on a phone), a header without a line, then one centred column, 768 at most: who is chatting (a pill with the avatar), title (`title / md`, desktop `title / lg`), one line of help, the message box, four suggestions (one column, desktop two), and the models (two columns, desktop three) with **Explore all**.

Message box: corner `composer` (26), the text on top, then attach, the model, the microphone and Send. Chosen model: `accent` border and `accent-soft` fill.

Sidebar: logo and name, **New chat**, **Explore models**, search, pinned chats, then chats by day. At the bottom, the person and Settings.

## Behaviour
- Send, or a suggestion, starts a chat with the chosen model and opens it. The reply is already being written there.
- Enter sends on computers; on phones and tablets it starts a new line (Settings can change this). Never while a Vietnamese keyboard is still composing a word. Shift+Enter is always a new line.
- `@` lists models for this message; arrows and Enter pick one.
- Up to 6 attachments. Photos are made smaller in the browser. Documents say "Reading…" and Send waits for them. Files can be dropped or pasted on desktop.
- With a photo and a model that can't see pictures, a red line says so and Send is off.
- The microphone records, then writes the words into the box for the person to check. It never sends by itself.
- Sidebar: search finds titles at once, and words inside messages from two letters on, whatever the accents. Pinned chats can be dragged. **New** marks a chat someone shared that isn't opened yet.
- The sidebar can be put away on desktop; the device remembers it.

## API (expected)
- `POST /api/chats/[id]/messages` starts the chat (see Chat).
- `GET /api/chats/search?q=` → `{ hits }`, at least 2 letters, the person's own chats only.
- `PUT /api/chats/pinned` `{ ids }` → `{ ok }` | 409 `stale`.
- `POST /api/attachments/extract` (document) → text | 413 `too-big` | 415 `unsupported` | 422 `empty`.
- `POST /api/voice/transcribe` (audio) → `{ text }` | 413 | 502 `failed`.

## Acceptance criteria
1. A new chat starts with the family's default model, whoever is chatting.
2. Send is off when there is nothing to send, while a file is being read, and when the model can't see an attached photo.
3. Hidden models appear nowhere here.
4. Searching "da lat" finds "Đà Lạt".
5. On a phone the box stays above the keyboard and every target is at least 44.

## Implementation
**Next.js:** client page in the `(app)` group, already built. The same `Composer` serves the chat. The desktop layout starts at 48rem wide and 32rem tall (`md:` in `globals.css`), so a phone on its side keeps the phone layout.
