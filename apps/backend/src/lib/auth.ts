import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getRawDb } from "./db.js";
import { env } from "./env.js";

// Top-level await is OK in ESM (NodeNext + ES2022 target).
const db = await getRawDb();

export const auth = betterAuth({
    database: mongodbAdapter(db),
    emailAndPassword: { enabled: true },
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    // Vite dev server; falls back to 5174 when 5173 is already in use.
    trustedOrigins: ["http://localhost:5173"],
});

export type Session = typeof auth.$Infer.Session;
