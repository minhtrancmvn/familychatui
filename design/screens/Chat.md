# Chat

**Code:** `src/app/(app)/chat/[id]/page.tsx`, `src/components/message-item.tsx`, `src/components/markdown.tsx`, `src/components/file-card.tsx`, `src/components/canvas.tsx`, `src/components/lightbox.tsx`. Design: `screens/Chat.tsx`. A conversation with a model, and the files it makes.

## Layout
Header 56: the model's tile (30), the title and, in `caption / regular`, the model, "Pinned" and who shared it. On the right, new chat (phone, or when the sidebar is away) and the ⋯ menu. Messages are one column, 768 at most, 24 apart. The message box stays at the bottom.

- A person: orange bubble on the right, 85% at most, photos and files above the words.
- A model: tile (32), name, grey bubble, then sources, then actions.
- An open file covers the screen on a phone and takes the right half on desktop.
- A photo opens on solid black.

## Behaviour
- Before the first words: three dots, or "Searching the web…", or a placeholder while a picture is drawn. Then the words arrive as they are written.
- While a reply is written, Send queues the message above the box; it goes out when the reply ends. **Stop** keeps what is there and says "Stopped".
- A failed reply says "Something went wrong. Try again." with the reason in grey.
- Actions: **Copy**, **Read aloud**, **Share**, and on the last reply **Regenerate** and **Retry with…** another model. On desktop, older replies show theirs on hover or focus. A picture has **Download** in place of Copy and Read aloud.
- Scrolling up stops following the reply and shows a round button back to the latest message.
- ⋯ menu: **Rename**, **Pin**, **Share**, **Delete**. Deleting asks first and then opens New chat.
- Sharing gives the other person their own copy. The dialog stays open so it can go to more people.
- Files: **Preview** or **Source**, **Edit**, **Copy** and download. Documents and presentations also download as PDF. A failed save keeps the text.
- A 3D shape with open edges says so and offers **Ask to fix it**, which sends the problem to the model.
- Leaving or losing the connection doesn't stop a reply: it is there on return.

## API (expected)
- `GET /api/chats/[id]` → the chat with its messages | 404 `not-found`.
- `POST /api/chats/[id]/messages` `{ userMessageId, replyId, modelId, title, text, attachments }` → an SSE stream: `snapshot`, `searching`, `sources`, `delta`, `done`, `end` | 400 | 409 `busy`.
- `GET …/messages/[messageId]/stream` picks the stream up again. `POST …/stop`. `POST …/regenerate` `{ modelId? }` | 409 `busy`.
- `PATCH …/messages/[messageId]` `{ was, content }` saves a changed file | 409 `changed`.
- `PATCH /api/chats/[id]` `{ title?, pinned? }`, `DELETE /api/chats/[id]`.
- `POST /api/chats/[id]/share` `{ profileId, messageId? }` | 409 `busy`.
- `POST /api/files/pdf` → the PDF | 422 `failed`. `POST /api/voice/speak` → audio | 502 `failed`.

## Acceptance criteria
1. Closing the browser in the middle of a reply and coming back shows the whole reply.
2. Nobody can open another person's chat: it looks the same as one that doesn't exist.
3. Stop never loses the words already written.
4. A web page or a 3D script from a reply can't read the app, its cookies or the network.
5. Long words, wide tables and long code scroll inside their own block, never the page.
6. Escape closes the topmost thing only, and the focus goes back to what opened it.

## Implementation
**Next.js:** client page, already built. `src/lib/runner.ts` follows the stream outside React. Web pages run in an `<iframe srcdoc>` with `sandbox="allow-scripts allow-modals"`, never `allow-same-origin`. The 3D view is three.js, loaded on demand; the design shows a drawing in its place. Formulas (KaTeX) are in the app and not drawn here.
