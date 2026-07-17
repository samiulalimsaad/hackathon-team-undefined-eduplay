import { betterAuth } from "better-auth";
import { anonymous } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getRawDb } from "./db.js";
import { env } from "./env.js";
import { getLeaderboard } from "./leaderboard.js";
import {
  AttemptHistoryModel,
  UserProgressModel,
  ProfileModel,
  UserBadgeModel,
  CareerPathModel,
} from "../models/index.js";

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
  plugins: [
    anonymous({
      // Guest played as `anonymousUser.id` before signing up; re-point their
      // progress docs to the new real account so nothing is lost.
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        const from = anonymousUser.user.id;
        const to = newUser.user.id;
        await Promise.all([
          AttemptHistoryModel.updateMany({ userId: from }, { $set: { userId: to } }),
          UserProgressModel.updateMany({ userId: from }, { $set: { userId: to } }).catch(() => {}),
          ProfileModel.updateOne({ userId: from }, { $set: { userId: to } }).catch(() => {}),
          UserBadgeModel.updateMany({ userId: from }, { $set: { userId: to } }).catch(() => {}),
          CareerPathModel.updateMany({ userId: from }, { $set: { userId: to } }).catch(() => {}),
          getLeaderboard().then((lb) => lb.renameUser(from, to)).catch(() => {}),
        ]);
      },
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;
