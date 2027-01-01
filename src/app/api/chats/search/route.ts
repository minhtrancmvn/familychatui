import type { NextRequest } from "next/server";

import { searchMessages } from "@/server/repo";
import { json, requireProfile } from "@/server/session";

/** Finds text inside the profile's own messages: ?q=, at least two characters. Case and accents don't matter. */
export async function GET(req: NextRequest) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  return json({ hits: q.length < 2 ? [] : searchMessages(auth.profile.id, q) });
}
