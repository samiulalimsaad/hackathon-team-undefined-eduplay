import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getRawDb } from "./db.js";
import { env } from "./env.js";

// Top-level await is OK in ESM (NodeNext + ES2022 target).
const db = await getRawDb();

// Build the trusted-origins list from env: the canonical BETTER_AUTH_URL plus
// any extra origins supplied via TRUSTED_ORIGINS (comma-separated) plus common
// local dev origins. This lets the same image run in local Docker and behind a
// production domain without a code change.
const extraOrigins =
  env.TRUSTED_ORIGINS?.split(",")
    .map((o) => o.trim())
    .filter(Boolean) ?? [];
const trustedOrigins = Array.from(
  new Set([
    env.BETTER_AUTH_URL,
    "http://127.0.0.1:5000",
    "http://localhost:5000",
    "http://localhost:5173",
    "http://localhost:5174",
    ...extraOrigins,
  ]),
);

export const auth = betterAuth({
  database: mongodbAdapter(db),
  emailAndPassword: { enabled: true },
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins,
});

export type Session = typeof auth.$Infer.Session;
