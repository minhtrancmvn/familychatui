import "server-only";

import { DEFAULT_HIDDEN_MODEL_IDS, DEFAULT_MODEL_ID, getModel, hasModel, MODELS } from "@/lib/models";
import type {
  Attachment,
  Chat,
  FamilySettings,
  Lang,
  Message,
  MessageStatus,
  OutgoingAttachment,
  Profile,
  ProfileInput,
  SearchHit,
  Source,
  UsageReport,
} from "@/lib/types";
import { foldText } from "@/lib/util";

import { db, tx } from "./db";
import type { GeneratedImage } from "./ninerouter";

// ---------- profiles ----------

interface ProfileRow {
  id: string;
  name: string;
  emoji: string;
  color: string;
  language: Lang;
  pin_hash: string | null;
}

function toProfile(r: ProfileRow, adminId: string | null): Profile {
  return {
    id: r.id,
    name: r.name,
    emoji: r.emoji,
    color: r.color,
    language: r.language,
    hasPin: r.pin_hash !== null,
    isAdmin: r.id === adminId,
  };
}

const ADMIN_SETTING = "admin_profile_id";

/** The family admin: the saved one, else the oldest profile (whoever set the app up). Null with no profiles. */
export function adminProfileId(): string | null {
  const saved = getSetting(ADMIN_SETTING);
  if (saved && db().prepare("SELECT 1 FROM profiles WHERE id = ?").get(saved)) return saved;
  const first = db().prepare("SELECT id FROM profiles ORDER BY created_at, rowid LIMIT 1").get() as { id: string } | undefined;
  if (!first) return null;
  setSetting(ADMIN_SETTING, first.id);
  return first.id;
}

export function listProfiles(): Profile[] {
  const rows = db().prepare("SELECT * FROM profiles ORDER BY created_at, rowid").all() as unknown as ProfileRow[];
  const adminId = adminProfileId();
  return rows.map((r) => toProfile(r, adminId));
}

export function getProfile(id: string): Profile | null {
  const row = db().prepare("SELECT * FROM profiles WHERE id = ?").get(id) as ProfileRow | undefined;
  return row ? toProfile(row, adminProfileId()) : null;
}

/** undefined: no such profile. null: the profile has no PIN. */
export function getPinHash(id: string): string | null | undefined {
  const row = db().prepare("SELECT pin_hash FROM profiles WHERE id = ?").get(id) as { pin_hash: string | null } | undefined;
  return row ? row.pin_hash : undefined;
}

export function countProfiles(): number {
  return (db().prepare("SELECT COUNT(*) AS n FROM profiles").get() as { n: number }).n;
}

export function createProfile(id: string, input: ProfileInput, pinHash: string | null): Profile {
  db()
    .prepare("INSERT INTO profiles (id, name, emoji, color, language, pin_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(id, input.name, input.emoji, input.color, input.language, pinHash, Date.now());
  return getProfile(id)!;
}

/** pinHash: a hash sets the PIN, null removes it, undefined keeps it. */
export function updateProfile(id: string, input: ProfileInput, pinHash: string | null | undefined): Profile | null {
  const conn = db();
  const result = conn
    .prepare("UPDATE profiles SET name = ?, emoji = ?, color = ?, language = ? WHERE id = ?")
    .run(input.name, input.emoji, input.color, input.language, id);
  if (result.changes === 0) return null;
  if (pinHash !== undefined) conn.prepare("UPDATE profiles SET pin_hash = ? WHERE id = ?").run(pinHash, id);
  return getProfile(id);
}

export function setProfileLanguage(id: string, language: Lang): Profile | null {
  db().prepare("UPDATE profiles SET language = ? WHERE id = ?").run(language, id);
  return getProfile(id);
}

export function getAbout(id: string): string {
  return (db().prepare("SELECT about FROM profiles WHERE id = ?").get(id) as { about: string } | undefined)?.about ?? "";
}

export function setAbout(id: string, about: string): void {
  db().prepare("UPDATE profiles SET about = ? WHERE id = ?").run(about, id);
}

/** The note of whoever owns the chat. */
export function aboutForChat(chatId: string): string {
  const owner = chatOwner(chatId);
  return owner ? getAbout(owner) : "";
}

/** Deletes the profile with its chats (ON DELETE CASCADE). */
export function deleteProfile(id: string): boolean {
  return db().prepare("DELETE FROM profiles WHERE id = ?").run(id).changes > 0;
}

// ---------- key/value settings ----------

export function getSetting(key: string): string | null {
  const row = db().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
  db()
    .prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(key, value);
}

// ---------- family settings ----------

/** Keeps settings valid against the current catalog: a known default that is always visible, one visible model at least. */
export function normalizeSettings(input: Partial<FamilySettings>): FamilySettings {
  const defaultModelId = input.defaultModelId && hasModel(input.defaultModelId) ? input.defaultModelId : DEFAULT_MODEL_ID;
  const hidden = Array.from(new Set(input.hiddenModelIds ?? DEFAULT_HIDDEN_MODEL_IDS)).filter(
    (id) => hasModel(id) && id !== defaultModelId,
  );
  return { defaultModelId, hiddenModelIds: hidden.length >= MODELS.length ? [] : hidden };
}

export function getFamilySettings(): FamilySettings {
  const row = db().prepare("SELECT value FROM settings WHERE key = 'family'").get() as { value: string } | undefined;
  let saved: Partial<FamilySettings> = {};
  try {
    if (row) saved = JSON.parse(row.value) as Partial<FamilySettings>;
  } catch {
    saved = {};
  }
  return normalizeSettings(saved);
}

export function saveFamilySettings(settings: FamilySettings): FamilySettings {
  const clean = normalizeSettings(settings);
  db()
    .prepare("INSERT INTO settings (key, value) VALUES ('family', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(JSON.stringify(clean));
  return clean;
}

// ---------- chats and messages ----------

interface ChatRow {
  id: string;
  profile_id: string;
  title: string;
  model_id: string;
  created_at: number;
  updated_at: number;
  pinned: number;
  pin_order: number | null;
  shared_by: string | null;
  unseen: number;
}

interface MessageRow {
  id: string;
  chat_id: string;
  role: "user" | "assistant";
  content: string;
  model_id: string;
  status: MessageStatus;
  sources: string | null;
  error: string | null;
  created_at: number;
}

interface AttachmentRow {
  id: string;
  message_id: string;
  name: string;
  size: number;
  kind: "image" | "file";
  mime: string;
  data: string;
}

function toChat(r: ChatRow, messages: Message[] = [], loaded = false): Chat {
  return {
    id: r.id,
    profileId: r.profile_id,
    title: r.title,
    modelId: r.model_id,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    pinned: r.pinned === 1,
    pinOrder: r.pin_order ?? undefined,
    sharedBy: r.shared_by ?? undefined,
    unseen: r.unseen === 1 || undefined,
    messages,
    loaded,
  };
}

function parseSources(raw: string | null): Source[] | undefined {
  if (!raw) return undefined;
  try {
    const list = JSON.parse(raw) as Source[];
    return list.length ? list : undefined;
  } catch {
    return undefined;
  }
}

function toMessage(r: MessageRow, attachments: Attachment[]): Message {
  return {
    id: r.id,
    role: r.role,
    content: r.content,
    modelId: r.model_id,
    createdAt: r.created_at,
    status: r.status,
    attachments: attachments.length ? attachments : undefined,
    sources: parseSources(r.sources),
    error: r.error ?? undefined,
  };
}

export function listChats(profileId: string): Chat[] {
  const rows = db()
    .prepare("SELECT * FROM chats WHERE profile_id = ? ORDER BY updated_at DESC")
    .all(profileId) as unknown as ChatRow[];
  return rows.map((r) => toChat(r));
}

export function chatOwner(chatId: string): string | null {
  const row = db().prepare("SELECT profile_id FROM chats WHERE id = ?").get(chatId) as { profile_id: string } | undefined;
  return row?.profile_id ?? null;
}

function messageRows(chatId: string): MessageRow[] {
  return db()
    .prepare("SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at, rowid")
    .all(chatId) as unknown as MessageRow[];
}

function attachmentRows(chatId: string, withData: boolean, userOnly = false): AttachmentRow[] {
  const cols = withData ? "a.*" : "a.id, a.message_id, a.name, a.size, a.kind, a.mime, '' AS data";
  return db()
    .prepare(
      `SELECT ${cols} FROM attachments a JOIN messages m ON m.id = a.message_id WHERE m.chat_id = ?${userOnly ? " AND m.role = 'user'" : ""} ORDER BY a.message_id, a.position`,
    )
    .all(chatId) as unknown as AttachmentRow[];
}

/** Replies in the chat that are pictures from an image model (their text is empty). */
function pictureReplyIds(chatId: string): Set<string> {
  const rows = db()
    .prepare(
      "SELECT DISTINCT a.message_id FROM attachments a JOIN messages m ON m.id = a.message_id WHERE m.chat_id = ? AND m.role = 'assistant'",
    )
    .all(chatId) as Array<{ message_id: string }>;
  return new Set(rows.map((r) => r.message_id));
}

/** Name, size and kind of a message's attachments (for a reply: the pictures an image model made). */
export function messageAttachments(messageId: string): Attachment[] {
  return db()
    .prepare("SELECT id, name, size, kind FROM attachments WHERE message_id = ? ORDER BY position")
    .all(messageId) as unknown as Attachment[];
}

/** A picture from one of the profile's chats (an upload or a generated one), with its data: URL. */
export function getImageAttachment(profileId: string, attachmentId: string): { name: string; data: string } | null {
  const row = db()
    .prepare(
      `SELECT a.name, a.data FROM attachments a JOIN messages m ON m.id = a.message_id JOIN chats c ON c.id = m.chat_id
       WHERE a.id = ? AND c.profile_id = ? AND a.kind = 'image'`,
    )
    .get(attachmentId, profileId) as { name: string; data: string } | undefined;
  return row ?? null;
}

/** The chat with its messages, if it belongs to the profile. Attachment contents stay on the server. */
export function getChat(profileId: string, chatId: string): Chat | null {
  const row = db().prepare("SELECT * FROM chats WHERE id = ? AND profile_id = ?").get(chatId, profileId) as
    | ChatRow
    | undefined;
  if (!row) return null;
  if (row.unseen) db().prepare("UPDATE chats SET unseen = 0 WHERE id = ?").run(chatId);
  const byMessage = new Map<string, Attachment[]>();
  for (const a of attachmentRows(chatId, false)) {
    const list = byMessage.get(a.message_id) ?? [];
    list.push({ id: a.id, name: a.name, size: a.size, kind: a.kind });
    byMessage.set(a.message_id, list);
  }
  const messages = messageRows(chatId).map((m) => toMessage(m, byMessage.get(m.id) ?? []));
  return toChat(row, messages, true);
}

const MAX_HITS = 30;

/** The newest messages of the profile that contain `query`, at most one per chat. */
export function searchMessages(profileId: string, query: string): SearchHit[] {
  const wanted = foldText(query);
  const hits = new Map<string, SearchHit>();
  if (!wanted) return [];
  const rows = db()
    .prepare(
      "SELECT m.id, m.chat_id, m.content FROM messages m JOIN chats c ON c.id = m.chat_id WHERE c.profile_id = ? ORDER BY m.created_at DESC, m.rowid DESC",
    )
    .iterate(profileId) as Iterable<{ id: string; chat_id: string; content: string }>;
  for (const row of rows) {
    if (hits.has(row.chat_id) || !foldText(row.content).includes(wanted)) continue;
    hits.set(row.chat_id, { chatId: row.chat_id, messageId: row.id, ...excerpt(row.content, wanted) });
    if (hits.size >= MAX_HITS) break;
  }
  return [...hits.values()];
}

/** The text around the first match. Letters are folded one by one here, so positions fit the original text. */
function excerpt(content: string, wanted: string): Pick<SearchHit, "before" | "match" | "after"> {
  const letters = Array.from(content.normalize("NFC"));
  let folded = "";
  const at: number[] = [];
  letters.forEach((letter, i) => {
    for (const unit of foldText(letter)) {
      folded += unit;
      for (let k = 0; k < unit.length; k++) at.push(i);
    }
  });
  const found = folded.indexOf(wanted);
  const start = at[found] ?? 0;
  const end = (at[found + wanted.length - 1] ?? 0) + 1;
  const clean = (from: number, to: number) => letters.slice(Math.max(0, from), to).join("").replace(/\s+/g, " ");
  return { before: `${start > 24 ? "…" : ""}${clean(start - 24, start).trimStart()}`, match: clean(start, end), after: clean(end, end + 80) };
}

/** A rename by a person; automatic titles never replace it. */
export function renameChat(profileId: string, chatId: string, title: string): boolean {
  return (
    db().prepare("UPDATE chats SET title = ?, title_state = 'user' WHERE id = ? AND profile_id = ?").run(title, chatId, profileId)
      .changes > 0
  );
}

/** The chat's first question and first finished answer, if its title is still the initial one. */
export function untitledFirstExchange(chatId: string): { user: string; assistant: string } | null {
  const chat = db().prepare("SELECT title_state FROM chats WHERE id = ?").get(chatId) as { title_state: string } | undefined;
  if (chat?.title_state !== "initial") return null;
  const rows = messageRows(chatId);
  const user = rows.find((m) => m.role === "user");
  const pictures = pictureReplyIds(chatId);
  const reply = rows.find((m) => m.role === "assistant" && m.status === "done" && (m.content.trim() || pictures.has(m.id)));
  if (!user || !reply) return null;
  const names = (db().prepare("SELECT name FROM attachments WHERE message_id = ? ORDER BY position").all(user.id) as Array<{ name: string }>)
    .map((a) => a.name)
    .join(", ");
  const question = [user.content.trim(), names && `(attached: ${names})`].filter(Boolean).join("\n");
  return { user: question, assistant: reply.content.trim() || pictureNote(reply.model_id) };
}

/** Saves a model-written title unless someone renamed the chat meanwhile. */
export function setGeneratedTitle(chatId: string, title: string): boolean {
  return db().prepare("UPDATE chats SET title = ?, title_state = 'generated' WHERE id = ? AND title_state = 'initial'").run(title, chatId)
    .changes > 0;
}

/** Pins a chat at the top of the pinned list, or unpins it. Returns false when the chat isn't this profile's. */
export function setPinned(profileId: string, chatId: string, pinned: boolean): boolean {
  if (!pinned) {
    return (
      db().prepare("UPDATE chats SET pinned = 0, pin_order = NULL WHERE id = ? AND profile_id = ?").run(chatId, profileId).changes > 0
    );
  }
  return tx(() => {
    const top = db().prepare("SELECT MIN(pin_order) AS top FROM chats WHERE profile_id = ? AND pinned = 1").get(profileId) as {
      top: number | null;
    };
    const order = (top.top ?? 0) - 1;
    return (
      db()
        .prepare("UPDATE chats SET pinned = 1, pin_order = ? WHERE id = ? AND profile_id = ? AND pinned = 0")
        .run(order, chatId, profileId).changes > 0 ||
      db().prepare("SELECT 1 FROM chats WHERE id = ? AND profile_id = ?").get(chatId, profileId) !== undefined
    );
  });
}

/** Saves the order of a profile's pinned chats. `ids` must be exactly the pinned chats, top first. */
export function reorderPinned(profileId: string, ids: string[]): boolean {
  return tx(() => {
    const current = (db().prepare("SELECT id FROM chats WHERE profile_id = ? AND pinned = 1").all(profileId) as Array<{ id: string }>).map(
      (r) => r.id,
    );
    if (current.length !== ids.length || !ids.every((id) => current.includes(id))) return false;
    const update = db().prepare("UPDATE chats SET pin_order = ? WHERE id = ? AND profile_id = ?");
    ids.forEach((id, i) => update.run(i, id, profileId));
    return true;
  });
}

/**
 * Deletes chats whose last message is older than `cutoff` (ms), except those kept forever. Only one
 * profile's chats when `profileId` is given. Returns the deleted chat ids.
 */
export function deleteChatsInactiveSince(cutoff: number, profileId?: string): string[] {
  return tx(() => {
    const where = `pinned = 0 AND updated_at < ?${profileId ? " AND profile_id = ?" : ""}`;
    const args = profileId ? [cutoff, profileId] : [cutoff];
    const ids = (db().prepare(`SELECT id FROM chats WHERE ${where}`).all(...args) as Array<{ id: string }>).map((r) => r.id);
    if (ids.length) db().prepare(`DELETE FROM chats WHERE ${where}`).run(...args);
    return ids;
  });
}

export function deleteChat(profileId: string, chatId: string): boolean {
  return db().prepare("DELETE FROM chats WHERE id = ? AND profile_id = ?").run(chatId, profileId).changes > 0;
}

/**
 * Copies a chat (or one reply and the question before it) into another profile, attachments included. Returns
 * false when the chat or message isn't the sender's.
 */
export function shareChat(from: Profile, chatId: string, toProfileId: string, messageId?: string): boolean {
  return tx(() => {
    const conn = db();
    const chat = conn.prepare("SELECT * FROM chats WHERE id = ? AND profile_id = ?").get(chatId, from.id) as ChatRow | undefined;
    if (!chat) return false;
    let rows = messageRows(chatId);
    if (messageId) {
      const end = rows.findIndex((m) => m.id === messageId);
      if (end < 0) return false;
      rows = rows.slice(rows[end].role === "assistant" && rows[end - 1]?.role === "user" ? end - 1 : end, end + 1);
    }
    if (!rows.length) return false;
    const copyId = crypto.randomUUID();
    const now = Date.now();
    conn
      .prepare(
        "INSERT INTO chats (id, profile_id, title, model_id, created_at, updated_at, title_state, shared_by, unseen) VALUES (?, ?, ?, ?, ?, ?, 'user', ?, 1)",
      )
      .run(copyId, toProfileId, chat.title, chat.model_id, now, now, from.name);
    const copyMessage = conn.prepare(
      "INSERT INTO messages (id, chat_id, role, content, model_id, status, sources, error, created_at) SELECT ?, ?, role, content, model_id, status, sources, error, created_at FROM messages WHERE id = ?",
    );
    const copyAttachment = conn.prepare(
      "INSERT INTO attachments (id, message_id, position, name, size, kind, mime, data) SELECT ?, ?, position, name, size, kind, mime, data FROM attachments WHERE id = ?",
    );
    for (const row of rows) {
      const id = crypto.randomUUID();
      copyMessage.run(id, copyId, row.id);
      for (const a of messageAttachments(row.id)) copyAttachment.run(crypto.randomUUID(), id, a.id);
    }
    return true;
  });
}

export function getMessage(messageId: string): MessageRow | null {
  return (db().prepare("SELECT * FROM messages WHERE id = ?").get(messageId) as MessageRow | undefined) ?? null;
}

export function messageExists(id: string): boolean {
  return db().prepare("SELECT 1 FROM messages WHERE id = ?").get(id) !== undefined;
}

/** Saves a new turn: creates the chat on its first message, then the user message and an empty streaming reply. */
export function saveTurn(opts: {
  profileId: string;
  chatId: string;
  title: string;
  modelId: string;
  userMessageId: string;
  replyId: string;
  text: string;
  attachments: OutgoingAttachment[];
}): void {
  const now = Date.now();
  tx(() => {
    const conn = db();
    if (chatOwner(opts.chatId) === null) {
      conn
        .prepare("INSERT INTO chats (id, profile_id, title, model_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)")
        .run(opts.chatId, opts.profileId, opts.title, opts.modelId, now, now);
    } else {
      conn.prepare("UPDATE chats SET model_id = ?, updated_at = ? WHERE id = ?").run(opts.modelId, now, opts.chatId);
    }
    const insertMessage = conn.prepare(
      "INSERT INTO messages (id, chat_id, role, content, model_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    insertMessage.run(opts.userMessageId, opts.chatId, "user", opts.text, opts.modelId, "done", now);
    insertMessage.run(opts.replyId, opts.chatId, "assistant", "", opts.modelId, "streaming", now + 1);
    const insertAttachment = conn.prepare(
      "INSERT INTO attachments (id, message_id, position, name, size, kind, mime, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    );
    opts.attachments.forEach((a, i) =>
      insertAttachment.run(a.id, opts.userMessageId, i, a.name, a.size, a.kind, a.mime, a.data),
    );
  });
}

/** Clears a reply so it can be written again, possibly by another model. */
export function resetReply(chatId: string, replyId: string, modelId: string): void {
  tx(() => {
    const conn = db();
    conn
      .prepare("UPDATE messages SET content = '', status = 'streaming', model_id = ?, sources = NULL, error = NULL WHERE id = ?")
      .run(modelId, replyId);
    conn.prepare("DELETE FROM attachments WHERE message_id = ?").run(replyId);
    conn.prepare("UPDATE chats SET model_id = ?, updated_at = ? WHERE id = ?").run(modelId, Date.now(), chatId);
  });
}

/** Replaces a finished reply's text, if it still is what the edit started from. */
export function editReply(chatId: string, messageId: string, was: string, content: string): boolean {
  return (
    db()
      .prepare("UPDATE messages SET content = ? WHERE id = ? AND chat_id = ? AND role = 'assistant' AND status != 'streaming' AND content = ?")
      .run(content, messageId, chatId, was).changes === 1
  );
}

export function saveReplyProgress(replyId: string, content: string): void {
  db().prepare("UPDATE messages SET content = ? WHERE id = ? AND status = 'streaming'").run(content, replyId);
}

/** "image-2026-11-15-0712.png": a download name for a generated picture. */
function pictureName(mime: string, at: Date, index: number): string {
  const stamp = at.toISOString().slice(0, 16).replace("T", "-").replace(":", "");
  const ext = mime === "image/jpeg" ? "jpg" : mime.slice("image/".length);
  return `image-${stamp}${index ? `-${index + 1}` : ""}.${ext}`;
}

/** Saves the finished reply and the pictures an image model made. Returns those pictures' details. */
export function finishReply(
  replyId: string,
  result: { content: string; status: Exclude<MessageStatus, "streaming">; sources: Source[]; error?: string; images?: GeneratedImage[] },
): Attachment[] {
  const now = new Date();
  return tx(() => {
    const conn = db();
    conn
      .prepare("UPDATE messages SET content = ?, status = ?, sources = ?, error = ? WHERE id = ?")
      .run(
        result.content,
        result.status,
        result.sources.length ? JSON.stringify(result.sources) : null,
        result.error ?? null,
        replyId,
      );
    const insert = conn.prepare(
      "INSERT INTO attachments (id, message_id, position, name, size, kind, mime, data) VALUES (?, ?, ?, ?, ?, 'image', ?, ?)",
    );
    return (result.images ?? []).map((image, i): Attachment => {
      const attachment: Attachment = { id: crypto.randomUUID(), name: pictureName(image.mime, now, i), size: image.size, kind: "image" };
      insert.run(attachment.id, replyId, i, attachment.name, attachment.size, image.mime, image.data);
      return attachment;
    });
  });
}

export interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
  attachments: Array<{ name: string; kind: "image" | "file"; mime: string; data: string }>;
}

/**
 * Stands in for a picture reply in the conversation a model reads (and in title requests). It names the
 * image model, so a text model doesn't take the picture for something it claimed to do itself.
 */
function pictureNote(modelId: string): string {
  return `[${getModel(modelId).name} made a picture for this request, and the user can see it.]`;
}

/**
 * The conversation that leads up to (not including) the given reply, with the contents of what people
 * attached, for the model. A reply that was a picture shows up as a short note.
 */
export function historyBefore(chatId: string, replyId: string): HistoryMessage[] {
  const rows = messageRows(chatId);
  const end = rows.findIndex((m) => m.id === replyId);
  const byMessage = new Map<string, HistoryMessage["attachments"]>();
  for (const a of attachmentRows(chatId, true, true)) {
    const list = byMessage.get(a.message_id) ?? [];
    list.push({ name: a.name, kind: a.kind, mime: a.mime, data: a.data });
    byMessage.set(a.message_id, list);
  }
  const pictureReplies = pictureReplyIds(chatId);
  return rows
    .slice(0, end < 0 ? rows.length : end)
    .filter((m) => m.role === "user" || m.content.trim().length > 0 || pictureReplies.has(m.id))
    .map((m) => ({
      role: m.role,
      content: m.role === "assistant" && !m.content.trim() ? pictureNote(m.model_id) : m.content,
      attachments: byMessage.get(m.id) ?? [],
    }));
}

/**
 * Pictures for an image model to change, as data: URLs: the photos attached to the message it answers,
 * else the picture it made in the reply before (so "now give it a hat" edits that picture). None in a new chat.
 */
export function imageRefsFor(chatId: string, replyId: string): string[] {
  const rows = messageRows(chatId);
  const end = rows.findIndex((m) => m.id === replyId);
  const images = (messageId: string) =>
    (db().prepare("SELECT data FROM attachments WHERE message_id = ? AND kind = 'image' ORDER BY position").all(messageId) as Array<{ data: string }>).map(
      (r) => r.data,
    );
  const question = rows[end - 1];
  if (end < 1 || question.role !== "user") return [];
  const attached = images(question.id);
  if (attached.length) return attached;
  const previous = rows[end - 2];
  return previous?.role === "assistant" && previous.status === "done" ? images(previous.id) : [];
}

// ---------- usage (admin) ----------

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Family usage over the last `days` local days (today included). `tzOffsetMinutes` is the viewer's
 * offset from UTC (+420 in Vietnam), so days start at their midnight. Counts only what still exists:
 * chats removed by the retention cleanup or by their owner are gone from these numbers too.
 */
export function usageReport(days: number, tzOffsetMinutes: number): UsageReport {
  const conn = db();
  const offset = tzOffsetMinutes * 60_000;
  const today = Math.floor((Date.now() + offset) / DAY_MS);
  const firstDay = today - days + 1;
  const since = firstDay * DAY_MS - offset;
  // A shared chat is a copy; what was written before it was shared counts only in the original.
  const own = (m: string) => `${m}.created_at >= (SELECT created_at FROM chats WHERE id = ${m}.chat_id)`;
  const count = (sql: string) => (conn.prepare(sql).get(since) as { n: number }).n;

  const replies = conn
    .prepare(
      `SELECT m.model_id AS modelId, COUNT(*) AS replies, SUM(m.status = 'error') AS failed,
              COALESCE(SUM((SELECT COUNT(*) FROM attachments a WHERE a.message_id = m.id)), 0) AS pictures
       FROM messages m WHERE m.role = 'assistant' AND m.status != 'streaming' AND m.created_at >= ? AND ${own("m")}
       GROUP BY m.model_id ORDER BY replies DESC, m.model_id`,
    )
    .all(since) as Array<{ modelId: string; replies: number; failed: number; pictures: number }>;

  const perDay = new Map(
    (
      conn
        .prepare(
          `SELECT CAST((m.created_at + ?) / 86400000 AS INTEGER) AS d, COUNT(*) AS n FROM messages m WHERE m.role = 'user' AND m.created_at >= ? AND ${own("m")} GROUP BY d`,
        )
        .all(offset, since) as Array<{ d: number; n: number }>
    ).map((r) => [r.d, r.n]),
  );
  const daily = Array.from({ length: days }, (_, i) => ({
    day: new Date((firstDay + i) * DAY_MS).toISOString().slice(0, 10),
    messages: perDay.get(firstDay + i) ?? 0,
  }));

  const errors = conn
    .prepare(
      `SELECT m.error, COUNT(*) AS count FROM messages m
       WHERE m.role = 'assistant' AND m.status = 'error' AND m.error IS NOT NULL AND m.created_at >= ? AND ${own("m")}
       GROUP BY m.error ORDER BY count DESC, m.error LIMIT 5`,
    )
    .all(since) as Array<{ error: string; count: number }>;

  return {
    days,
    totals: {
      messages: count(`SELECT COUNT(*) AS n FROM messages m WHERE m.role = 'user' AND m.created_at >= ? AND ${own("m")}`),
      newChats: count("SELECT COUNT(*) AS n FROM chats WHERE created_at >= ? AND shared_by IS NULL"),
      replies: replies.reduce((sum, r) => sum + r.replies, 0),
      failed: replies.reduce((sum, r) => sum + r.failed, 0),
      pictures: replies.reduce((sum, r) => sum + r.pictures, 0),
      activeProfiles: count(
        `SELECT COUNT(DISTINCT c.profile_id) AS n FROM messages m JOIN chats c ON c.id = m.chat_id WHERE m.role = 'user' AND m.created_at >= ? AND ${own("m")}`,
      ),
      profiles: countProfiles(),
    },
    daily,
    models: replies,
    errors,
  };
}
