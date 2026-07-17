import "dotenv/config";
import path from "node:path";
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { connectDb } from "./lib/db.js";
import { env } from "./lib/env.js";
import { contentRouter } from "./routes/content.js";
import { scoreRouter } from "./routes/score.js";
import { leaderboardRouter } from "./routes/leaderboard.js";
import { topicsRouter } from "./routes/topics.js";
import { meRouter } from "./routes/me.js";
import { preferencesRouter } from "./routes/preferences.js";
import { playRouter } from "./routes/play.js";
import { gameShellsRouter } from "./routes/gameShells.js";
import { selfEvaluationRouter } from "./routes/selfEvaluation.js";
import { selfAssessmentQuestionsRouter } from "./routes/selfAssessmentQuestions.js";
import { historyRouter } from "./routes/history.js";
import { skillsRouter } from "./routes/skills.js";
import { careerSuggestionsRouter } from "./routes/careerSuggestions.js";
import { careerPathsRouter } from "./routes/careerPaths.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const app = express();

  // Trust the reverse proxy (nginx) so req.protocol/hostname reflect the
  // public HTTPS URL — required for Secure cookies (better-auth) to work.
  app.set("trust proxy", 1);

  app.use(morgan("dev"));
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
  app.use("/api/leaderboard", leaderboardRouter);
  app.use("/api/topics", topicsRouter);
  app.use("/api/me", meRouter);
  app.use("/api/preferences", preferencesRouter);
  app.use("/api/play", playRouter);
  app.use("/api/game-shells", gameShellsRouter);
  app.use("/api/self-evaluation", selfEvaluationRouter);
  app.use("/api/self-assessment-questions", selfAssessmentQuestionsRouter);
  app.use("/api/history", historyRouter);
  app.use("/api/skills", skillsRouter);
  app.use("/api/career", careerSuggestionsRouter);
  app.use("/api/career-paths", careerPathsRouter);

  // Serve the built SPA (single-container prod). No-op in dev: the dist
  // folder is absent, so we skip both the static mount and the SPA fallback.
  const frontendDist =
    process.env.FRONTEND_DIST ||
    path.resolve(__dirname, "../../frontend/dist");
  const serveFrontend = (() => {
    try {
      return statSync(frontendDist).isDirectory();
    } catch {
      return false;
    }
  })();
  if (serveFrontend) {
    app.use(express.static(frontendDist));
    // SPA fallback: any non-API GET returns index.html (client-side routing).
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api")) return next();
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  }

  await connectDb();

  app.listen(env.PORT, () => {
    process.stdout.write(`Backend listening on http://localhost:${env.PORT}\n`);
  });
}

main().catch((err) => {
  process.stderr.write(`Failed to start backend: ${String(err)}\n`);
  process.exit(1);
});
