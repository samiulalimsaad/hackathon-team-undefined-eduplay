import { ProfileModel } from "../models/index.js";
import { env } from "./env.js";

export interface Leaderboard {
  getTopN(n: number): Promise<{ userId: string; score: number }[]>;
  setScore(userId: string, score: number): Promise<void>;
  /** Increment a user's XP by delta and return the new total. */
  addXp(userId: string, delta: number): Promise<number>;
  /** Re-point a stored score from one userId to another (anonymous → real account link). */
  renameUser(from: string, to: string): Promise<void>;
}

const REDIS_KEY = "leaderboard:xp";

/** Redis ZSET-backed leaderboard (used when REDIS_URL is set). */
async function createRedisLeaderboard(url: string): Promise<Leaderboard> {
  const { Redis } = await import("ioredis");
  const redis = new Redis(url);

  return {
    async getTopN(n) {
      const flat = await redis.zrevrange(REDIS_KEY, 0, n - 1, "WITHSCORES");
      const out: { userId: string; score: number }[] = [];
      for (let i = 0; i < flat.length; i += 2) {
        out.push({ userId: flat[i], score: Number(flat[i + 1]) });
      }
      return out;
    },
    async setScore(userId, score) {
      await redis.zadd(REDIS_KEY, score, userId);
    },
    async addXp(userId, delta) {
      const next = await redis.zincrby(REDIS_KEY, delta, userId);
      return Number(next);
    },
    async renameUser(from, to) {
      const score = await redis.zscore(REDIS_KEY, from);
      if (score === null) return;
      await redis.zadd(REDIS_KEY, Number(score), to);
      await redis.zrem(REDIS_KEY, from);
    },
  };
}

/** Mongo-backed fallback over the Profile model. */
function createMongoLeaderboard(): Leaderboard {
  return {
    async getTopN(n) {
      const docs = await ProfileModel.find({}, { userId: 1, xp: 1 })
        .sort({ xp: -1 })
        .limit(n)
        .lean();
      return docs.map((d: any) => ({
        userId: d.userId as string,
        score: (d.xp as number) ?? 0,
      }));
    },
    async setScore(userId, score) {
      await ProfileModel.updateOne(
        { userId },
        { $set: { xp: score } },
        { upsert: true },
      );
    },
    async addXp(userId, delta) {
      const doc = await ProfileModel.findOneAndUpdate(
        { userId },
        { $inc: { xp: delta } },
        { upsert: true, new: true },
      ).lean();
      return ((doc as any)?.xp as number) ?? 0;
    },
    // No-op: ProfileModel.userId is already migrated by onLinkAccount,
    // so the Mongo-backed leaderboard already reflects the new id.
    async renameUser() {},
  };
}

let instance: Promise<Leaderboard> | null = null;

/** Memoized leaderboard: Redis if REDIS_URL is set, else Mongo. */
export function getLeaderboard(): Promise<Leaderboard> {
  if (!instance) {
    instance = env.REDIS_URL
      ? createRedisLeaderboard(env.REDIS_URL)
      : Promise.resolve(createMongoLeaderboard());
  }
  return instance;
}
