import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { connectDb } from "./lib/db.js";
import { env } from "./lib/env.js";
import { contentRouter } from "./routes/content.js";
import { scoreRouter } from "./routes/score.js";
import { quizRouter } from "./routes/quiz.js";
import { leaderboardRouter } from "./routes/leaderboard.js";
import { topicsRouter } from "./routes/topics.js";
import { meRouter } from "./routes/me.js";
import { preferencesRouter } from "./routes/preferences.js";
import { playRouter } from "./routes/play.js";

async function main() {
  const app = express();

  app.use(cors({ origin: "http://localhost:5173", credentials: true }));

  // Mount better-auth BEFORE express.json(). The *splat named wildcard is
  // REQUIRED under Express 5 / path-to-regexp v8 (bare "*" throws).
  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ ok: true, service: "eduplay-backend" });
  });

  app.use("/api/content", contentRouter);
  app.use("/api", scoreRouter);
  app.use("/api", quizRouter);
  app.use("/api/leaderboard", leaderboardRouter);
  app.use("/api/topics", topicsRouter);
  app.use("/api/me", meRouter);
  app.use("/api/preferences", preferencesRouter);
  app.use("/api/play", playRouter);

  await connectDb();

  app.listen(env.PORT, () => {
    process.stdout.write(`Backend listening on http://localhost:${env.PORT}\n`);
  });
}

main().catch((err) => {
  process.stderr.write(`Failed to start backend: ${String(err)}\n`);
  process.exit(1);
});
