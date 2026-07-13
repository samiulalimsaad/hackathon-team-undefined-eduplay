import type { Request } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth.js";

/**
 * Read the better-auth session from an Express request and return the user, or
 * null if unauthenticated. Routes use this to gate server-side scoring/XP.
 */
export async function requireUser(req: Request) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  return session?.user ?? null;
}
