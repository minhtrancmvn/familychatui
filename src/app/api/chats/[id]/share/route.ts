import type { NextRequest } from "next/server";

import { chatIsBusy } from "@/server/replies";
import { getProfile, shareChat } from "@/server/repo";
import { json, requireProfile } from "@/server/session";
import { isId, readJson } from "@/server/validate";

/**
 * Gives another profile its own copy of a chat, or of one answer with its question (`messageId`). Later changes
 * on either side stay there.
 */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/chats/[id]/share">) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const { id } = await ctx.params;
  const { profileId, messageId } = await readJson(req);
  if (typeof profileId !== "string" || (messageId !== undefined && !isId(messageId))) return json({ error: "bad-request" }, 400);
  if (profileId === auth.profile.id || !getProfile(profileId)) return json({ error: "bad-profile" }, 400);
  if (chatIsBusy(id)) return json({ error: "busy" }, 409);
  if (!shareChat(auth.profile, id, profileId, messageId)) return json({ error: "not-found" }, 404);
  return json({ ok: true });
}
