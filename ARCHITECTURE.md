# EduPlay — AI-Powered Game Engine Architecture

> The backbone for **thousands of AI-generated games** built from a small set of
> frozen React templates. A new game is **data + one registry line**, never a
> rewrite. This document is the design contract; the code that implements it is
> referenced inline by path.

**Core thesis:** _fixed game engines (frontend templates) + AI-generated JSON
content, validated by per-engine schemas, wrapped in a universal envelope._ The
AI only ever emits structured JSON content — never React, JSX, or HTML.

---

## 1. System Architecture

Four layers, each replaceable without touching the others:

```
┌──────────────────────────────────────────────────────────────┐
│ 1. RENDER    Frozen React engine templates (pure, JSON-driven) │
│              components/games/*  ← GameProps<T>                 │
├──────────────────────────────────────────────────────────────┤
│ 2. CONTRACT  @eduplay/schemas — per-engine content schemas +   │
│              the UNIVERSAL ENVELOPE (levels, rewards, timers,   │
│              i18n, a11y, assets…). Single source of truth,      │
│              validated at BOTH ends.                            │
├──────────────────────────────────────────────────────────────┤
│ 3. CONTENT   AI generates INNER content only (one engine shape).│
│              Server assembles the envelope deterministically.   │
│              lib/ai/* (providers + validated-retry loop)        │
├──────────────────────────────────────────────────────────────┤
│ 4. STORE     GameMetadata (searchable) ─contentRef→ GameContent │
│              (envelope). GameSession (per-play). Progress models.│
└──────────────────────────────────────────────────────────────┘
```

**Why this shape.** Tight per-engine schemas make AI output reliable (it targets
one known shape) and validation strict. The envelope lifts everything _cross-cutting_
(levels, rewards, XP, timers, assets, audio, accessibility, localization) out of
each engine and into one shared, optional, forward-compatible wrapper. So adding a
feature like localization is done **once**, for every engine, not per game.

**Data-driven principle.** Nothing about a specific game is hardcoded in a
component. The engine is a mechanic; the JSON is the game. Rendering `boxes` in a
flex container is code; _which_ boxes and the target layout is data.

---

## 2. Database Design (MongoDB + Mongoose)

Metadata is separated from the (heavy) content definition, and both from
user-specific progress.

| Collection        | Purpose | Key fields |
|-------------------|---------|-----------|
| **GameMetadata**  | Searchable/admin record. Cheap to list/filter/analyze. | `title, slug*, description, engine, topicId, subtopicId, difficulty, estimatedDuration, thumbnail, status(draft/published/archived), language, version, schemaVersion, aiModel, contentRef→GameContent` |
| **GameContent**   | The heavy game definition (a universal envelope). | `envelopeJson` |
| **GameSession**   | One personalized play instance (AI-generated per play). 24h TTL. | `userId, subtopicId, engine, contentJson(envelope), prefsSnapshot, status` |
| **Topic / Subtopic** | Content tree. Subtopic gates engines. | Topic `{name, slug*}`; Subtopic `{topicId, name, order, validEngines[]}` |
| **Profile**       | Authoritative XP/level store. | `userId*, xp, level` |
| **UserProgress**  | Per-subtopic progress. | `userId, subtopicId, completed, bestScore` (+ resume fields §10) |
| **Badge / UserBadge** | Achievements. | Badge `{name*, criteria}`; UserBadge `{userId, badgeId}` |
| **UserPreferences** | Onboarding + per-play personalization signals. | `userId*, preferredCategories[], topicInterests[], subtopicInterests[], difficulty, hints{}` |

`*` = unique index. Additional indexes on `GameMetadata`: `slug`, `status`,
`engine`, `subtopicId` — the fields lists/search/recommendations filter on.

**Two content lifecycles, on purpose:**
1. **Authored / offline-seeded** → `GameMetadata + GameContent` (searchable,
   published, reusable). Served by `GET /api/content/:subtopicId`.
2. **Runtime personalized** → `GameSession` (regenerated every play, never cached).
   Created by `POST /api/play/start`.

Files: [gameMetadata.ts](apps/backend/src/models/gameMetadata.ts),
[gameContent.ts](apps/backend/src/models/gameContent.ts),
[gameSession.ts](apps/backend/src/models/gameSession.ts). The legacy single
[game.ts](apps/backend/src/models/game.ts) model is `@deprecated`.

---

## 3. Folder Structure

```
packages/schemas/src/         # THE CONTRACT (shared by both apps)
  engine.ts                   #   registry: ENGINES, ENGINE_SCHEMAS, ENGINE_CATEGORIES, GameContentSchema
  envelope.ts                 #   universal envelope + makeEnvelope / envelopeContent / parseEnvelope
  layoutMatch.ts codeAssembler.ts bugHunter.ts memoryMatch.ts matchConnect.ts   # per-engine content+result
  preferences.ts

apps/backend/src/
  models/                     # gameMetadata, gameContent, gameSession, topic, subtopic, profile, …
  routes/                     # play (generate), score (authoritative), content (join), topics, me, …
  lib/
    scoring.ts                # server re-validates content, derives correctness
    engineSelect.ts leveling.ts badges.ts leaderboard.ts
    ai/                       # provider.ts (interface), anthropic|openai|gemini, generateValidated (retry)
      prompts/                # PROMPT_BUILDERS: one builder per engine
  scripts/                    # seed-fixtures (no-AI split), generate-content (AI seed)

apps/frontend/src/
  components/games/           # ENGINE TEMPLATES: GameShell, EngineRenderer (registry), <Engine>.tsx
  lib/validateContent.ts      # parseContent — validate before render
  pages/PlayFlow.tsx          # the play-loop orchestrator
  store/gameStore.ts          # Zustand phase machine
  api/                        # SWR reads + fetch mutations
```

**Where a new engine lands:** `packages/schemas/src/<engine>.ts` (+ register in
`engine.ts` and the envelope union) · `lib/scoring.ts` case · `lib/ai/prompts/<engine>.ts`
· `components/games/<Engine>.tsx` (+ `EngineRenderer` case). Nothing else.

---

## 4. Universal TypeScript Interfaces

Everything derives from Zod schemas (`z.infer`) so runtime validation and compile
types can never drift. Shapes (see [envelope.ts](packages/schemas/src/envelope.ts)):

```ts
// The cross-cutting wrapper around every game (all but 3 fields optional).
interface GameEnvelope {
  schemaVersion: string            // "1.0" — gates migrations
  engine: Engine                   // discriminator → picks the content shape
  content: EngineContent           // the AI-generated per-engine payload
  meta?: { title?; prompt?; objective?; instructions? }
  levels?: Level[]                 // multi-level (forward-compat); MVP uses `content`
  rewards?: { xp?; coins?; achievements?: string[] }
  timer?: { seconds: number }
  assets?: Asset[]                 // { id, kind, src, alt? }
  audio?: { music?; sfx?: Record<string,string> }
  accessibility?: { reducedMotion?; highContrast?; ariaLabel?; captions? }
  localization?: { language: string; strings?: Record<locale, Record<key,string>> }
  ext?: Record<string, unknown>    // forward-compat bag — new signals need no schema bump
}

// Frozen engine contract — every engine component is exactly this:
interface GameProps<T> { content: T; onComplete: (result: unknown) => void }
```

`onComplete` emits the engine's **raw result** (never a score); the server derives
the score. `Engine`, `ENGINE_SCHEMAS`, `ContentFor<E>` come from the registry.

---

## 5. Universal JSON Schema (the envelope)

The envelope is a **discriminated union on `engine`** — each variant shares the
cross-cutting fields and pins its own `content` schema, so validation is strict per
engine while features are universal. Design invariants:

- **Only `schemaVersion`, `engine`, `content` are required.** A single-screen MVP
  game stays tiny; the schema still _supports_ levels/characters/inventory/etc.
- **AI never emits the envelope** — it emits inner `content` for one engine. The
  server wraps it (`makeEnvelope`, [envelope.ts](packages/schemas/src/envelope.ts)).
  Keeps generation reliable and the envelope trustworthy.
- **Additive-only.** New optional fields anytime; the `ext` bag absorbs
  experiments. Bump `schemaVersion` **only** on a breaking content change; readers
  branch on it to migrate.
- **`envelopeContent(raw)`** returns the inner content whether `raw` is an envelope
  or a bare payload — the migration-safe seam used by scoring and the renderer, so
  old (bare) and new (enveloped) records both work.

Richer concepts from the brief map onto the envelope without new plumbing:
characters/NPCs/inventory/objectives ride inside a level's/engine's `content` (they
are mechanic-specific) or the `ext` bag; assets/animations/audio/timers/rewards/
a11y/i18n are first-class envelope fields shared by all engines.

---

## 6. Component Registry

Three parallel maps keyed by `Engine` — the "3 places" that make the system
data-driven ([engine.ts](packages/schemas/src/engine.ts),
[EngineRenderer.tsx](apps/frontend/src/components/games/EngineRenderer.tsx)):

| Map | Where | Role |
|-----|-------|------|
| `ENGINE_SCHEMAS` | schemas | engine → Zod content schema (validation, both ends) |
| `ENGINE_CATEGORIES` | schemas | engine → player-facing categories (preference-based selection) |
| `EngineRenderer` switch | frontend | engine → React component (render) |
| `PROMPT_BUILDERS` | backend | engine → AI prompt builder (generation) |

The renderer resolves the component dynamically from the `engine` on the
metadata/session — no caller knows the concrete component. **Adding an engine is a
6-seam checklist** (documented at the top of `engine.ts`): schema file · registry ·
scoring case · prompt builder · component · renderer case.

As of this writing, 15 engines ship through exactly this path — proof the
6-seam checklist scales without touching shared code. The full roster (see
`ENGINES` in [engine.ts](packages/schemas/src/engine.ts) for the source of
truth): `layout-match`, `code-assembler`, `bug-hunter`, `memory-match`,
`match-connect`, `sequence-builder`, `sort-categorize`, `sequence-sort`,
`swap-pairs`, `fill-the-blank`, `jigsaw-assembly`, `path-connect`,
`treasure-hunt`, `maze-explorer`, `hidden-object-challenge` — the last three
(the "exploration/spatial" batch) added
[TreasureHunt.tsx](apps/frontend/src/components/games/TreasureHunt.tsx),
[MazeExplorer.tsx](apps/frontend/src/components/games/MazeExplorer.tsx), and
[HiddenObjectChallenge.tsx](apps/frontend/src/components/games/HiddenObjectChallenge.tsx)
respectively, plus a shared
[SceneCanvas.tsx](apps/frontend/src/components/games/shared/SceneCanvas.tsx)
primitive (percentage-coordinate hotspots over a scene) reused by the first
and third of those.

---

## 7. Rendering Flow

```
1. Fetch metadata      TopicSelect → GET /api/topics (subtopics + progress)
2. Load game JSON      POST /api/play/start  → server selects engine (prefs),
                       AI generates inner content, server wraps → envelope,
                       persists GameSession, returns { playId, engine, contentJson }
                       (authored path instead: GET /api/content/:subtopicId → join)
3. Select component    EngineRenderer: envelopeContent() → parseContent(engine) →
                       registry switch picks the React template
4. Render              <Engine content={…} onComplete={…} /> — pure, JSON-driven
5. Track progress      onComplete(rawResult) → POST /api/score
6. Save rewards        scoreResult() re-validates envelope.content server-side,
                       awards XP (Profile) + badges, updates UserProgress + leaderboard
7. Resume              GameSession holds the exact content scored against; progress
                       fields (§10) allow resuming mid-game
```

Orchestrated by [PlayFlow.tsx](apps/frontend/src/pages/PlayFlow.tsx) +
[gameStore.ts](apps/frontend/src/store/gameStore.ts) phase machine
(`prestart→generating→play→learn→quiz→done`). Scoring is **server-authoritative** —
the client never sends a score ([scoring.ts](apps/backend/src/lib/scoring.ts)).

---

## 8. Example Metadata Records

```jsonc
// published — served by GET /api/content/:subtopicId
{ "title": "HTML Tag Match", "slug": "web-dev-html-tag-match",
  "engine": "memory-match", "difficulty": "easy", "estimatedDuration": 60,
  "status": "published", "language": "en", "version": 1, "schemaVersion": "1.0",
  "aiModel": "authored", "contentRef": "665f…c2", "subtopicId": "665f…a4" }

// draft — AI-generated, awaiting review (from scripts/generate-content.ts)
{ "title": "Example match-connect game", "slug": "example-match-connect-171…",
  "engine": "match-connect", "status": "draft", "schemaVersion": "1.0",
  "aiModel": "anthropic", "contentRef": "665f…d9", "subtopicId": "000…00" }

// archived — retired, hidden from play but kept for analytics
{ "title": "Old Flexbox Puzzle", "slug": "web-dev-old-flexbox",
  "engine": "layout-match", "status": "archived", "version": 3, "contentRef": "…" }
```

---

## 9. Example Game JSON (one envelope per genre)

```jsonc
// memory-match — pairs to flip & match
{ "schemaVersion": "1.0", "engine": "memory-match",
  "meta": { "title": "HTML Tag Match" }, "rewards": { "xp": 10 },
  "localization": { "language": "en" },
  "content": { "prompt": "Match each HTML tag to what it does.",
    "pairs": [ { "id": "p1", "a": "<a>", "b": "Hyperlink" },
               { "id": "p2", "a": "<img>", "b": "Image" } ] } }

// match-connect — link two columns
{ "schemaVersion": "1.0", "engine": "match-connect",
  "content": { "prompt": "Connect each property to the space it controls.",
    "left":  [ { "id": "l1", "label": "margin" }, { "id": "l2", "label": "padding" } ],
    "right": [ { "id": "r1", "label": "Space outside" }, { "id": "r2", "label": "Space inside" } ],
    "solution": [ { "leftId": "l1", "rightId": "r1" }, { "leftId": "l2", "rightId": "r2" } ] } }

// layout-match — CSS flexbox puzzle
{ "schemaVersion": "1.0", "engine": "layout-match",
  "content": { "boxes": [ { "id": "box1", "label": "A" } ],
    "target": { "style": { "justifyContent": "center", "alignItems": "center" } },
    "allowedProps": [ { "prop": "justifyContent", "values": ["flex-start","center","flex-end"] },
                      { "prop": "alignItems", "values": ["flex-start","center","flex-end"] } ],
    "solution": { "justifyContent": "center", "alignItems": "center" } } }

// code-assembler — reorder shuffled lines
{ "schemaVersion": "1.0", "engine": "code-assembler",
  "content": { "language": "html",
    "shuffledLines": [ { "id": "l1", "code": "<ul>" }, { "id": "l2", "code": "  <li>Coffee</li>" },
                       { "id": "l3", "code": "</ul>" } ],
    "correctOrder": ["l1", "l2", "l3"] } }
```

Authored examples for all four live in
[seed-fixtures.ts](apps/backend/scripts/seed-fixtures.ts).

---

## 10. User Progress Model

Progress is **never mixed** with the game definition. Score/XP/coins/badges/
completion are already authoritative server-side (`Profile`, `UserProgress`,
`Badge`/`UserBadge`, leaderboard). For resumable/multi-level play, `UserProgress`
(or the active `GameSession`) carries additive fields:

```ts
{ currentLevel?: number, gameState?: unknown /* engine-defined checkpoint blob */,
  checkpoints?: Array<{ level: number; at: Date; state: unknown }>,
  playTime?: number, startedAt?: Date, completedAt?: Date }
```

Resume = load the `GameSession` (holds the exact envelope scored against) + the
latest checkpoint, and re-enter the engine at `currentLevel`/`gameState`. MVP
engines are single-level, so these stay unset today — but the model and store are
ready.

---

## 11. Best Practices for Scalability & Maintainability

- **One contract, validated at both ends.** `@eduplay/schemas` is the only source
  of truth; backend validates before insert + re-validates on score, frontend
  validates before render. Rebuild the package after editing it (both apps consume
  its `dist`).
- **Server-authoritative scoring.** Clients submit raw results only; the server
  re-derives correctness from stored content. No trusted client score, ever.
- **Additive-only schema evolution.** New optional fields + the `ext` bag; bump
  `schemaVersion` only on breaking changes and branch on it.
- **Category taxonomy above engines.** Preferences pick _categories_; `selectEngine`
  maps them to a concrete engine — new engines join a category with zero UI change.
- **AI emits content, never structure.** No JSX/HTML/envelope from the model. The
  validated-retry loop re-prompts with Zod issues until the shape is correct.
- **Metadata ≠ content ≠ progress.** Three stores, three lifecycles; lists/search
  stay cheap, definitions stay heavy-but-lazy, progress stays per-user.

---

## 12. Recommendations for Future Expansion

Each maps to an existing seam — **no architectural change required**:

| Feature | Where it plugs in |
|---------|-------------------|
| New game genres / mechanics | the 6-seam engine checklist (§6) |
| New layouts / themes / skins | `assets` + `ext` on the envelope; renderer reads them |
| New AI prompts | swap/extend `PROMPT_BUILDERS`; providers unchanged |
| Adaptive difficulty / personalized content | `PromptContext` signals (already extensible) + `difficulty` → model tier |
| Multiplayer / PvP / co-op | new session type alongside `GameSession`; scoring stays server-side |
| Daily challenges / seasonal events | `GameMetadata` filters (`status`, tags) + scheduled selection |
| Localization | `envelope.localization` (already first-class) |
| Leaderboards / analytics | already live (Redis ZSET or Mongo fallback) + metadata is query-optimized |
| Versioning / AI regeneration | `GameMetadata.version` + `schemaVersion`; regenerate → new `GameContent`, repoint `contentRef` |
| Multi-level games | `envelope.levels[]` + progress checkpoints (§10) |

**Bottom line:** thousands of games, dozens of mechanics, and the whole roadmap
above are reachable by adding **data and small, isolated registry entries** — the
frozen engine templates and the universal contract do not churn.
