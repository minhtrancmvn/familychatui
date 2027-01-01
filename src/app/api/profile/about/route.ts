import type { NextRequest } from "next/server";

import { MAX_ABOUT_CHARS } from "@/lib/config";
import { getAbout, setAbout } from "@/server/repo";
import { json, requireProfile } from "@/server/session";
import { readJson } from "@/server/validate";

/**
 * The signed-in profile's "About me" note, given to the model in every chat. It can be personal (health, family),
 * so it has its own route: the profile list, which every unlocked device gets, never carries it.
 */
export async function GET(req: NextRequest) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  return json({ about: getAbout(auth.profile.id) });
}

export async function PUT(req: NextRequest) {
  const auth = requireProfile(req);
  if (auth instanceof Response) return auth;
  const { about } = await readJson(req);
  if (typeof about !== "string" || about.length > MAX_ABOUT_CHARS) return json({ error: "bad-about" }, 400);
  setAbout(auth.profile.id, about.trim());
  return json({ about: about.trim() });
}
