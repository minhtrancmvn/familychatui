import type { NextRequest } from "next/server";

import { chatOwner, editReply } from "@/server/repo";
import { json, requireProfile } from "@/server/session";
import { readJson } from "@/server/validate";

const MAX_REPLY_CHARS = 1_000_000;

/**
 * Saves a reply whose file was edited by hand in the canvas. `was` is the text the edit started from: if the reply
 * changed since (on another device, or written again), nothing is saved.
 */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/chats/[id]/messages/[messageId]">) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const { id, messageId } = await ctx.params;
  const { was, content } = await readJson(req);
  if (typeof was !== "string" || typeof content !== "string" || !content.trim() || content.length > MAX_REPLY_CHARS) {
    return json({ error: "bad-text" }, 400);
  }
  if (chatOwner(id) !== auth.profile.id) return json({ error: "not-found" }, 404);
  if (!editReply(id, messageId, was, content)) return json({ error: "changed" }, 409);
  return json({ ok: true });
}
