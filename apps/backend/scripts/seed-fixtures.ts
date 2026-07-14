// ============================================================================
// OFFLINE FIXTURES SEED — no AI, no network. Wipes the content collections and
// inserts a hand-authored, beginner-appropriate slice of EduPlay content so the
// app has real data to render locally. Game contentJson is validated against the
// frozen engine schemas before insert. Run with `pnpm db:seed:fixtures`.
// ============================================================================
import "dotenv/config";
import { ENGINE_SCHEMAS, type Engine } from "@eduplay/schemas";
import { connectDb } from "../src/lib/db.js";
import {
  TopicModel,
  SubtopicModel,
  GameModel,
  LearnCardModel,
  QuizQuestionModel,
  BadgeModel,
} from "../src/models/index.js";

/** Validate contentJson against the frozen engine schema, throwing on mismatch. */
function validateContent(engine: Engine, contentJson: unknown): unknown {
  return ENGINE_SCHEMAS[engine].parse(contentJson);
}

// ---- Game content (authored offline, validated before insert) --------------

const FLEXBOX_CENTERING = {
  prompt: "Center the single box both horizontally and vertically in the container.",
  boxes: [{ id: "box1", label: "A", color: "#3b82f6" }],
  target: {
    style: { justifyContent: "center", alignItems: "center" },
  },
  allowedProps: [
    { prop: "justifyContent", values: ["flex-start", "center", "flex-end"] },
    { prop: "alignItems", values: ["flex-start", "center", "flex-end"] },
  ],
  solution: { justifyContent: "center", alignItems: "center" },
};

const FLEXBOX_DISTRIBUTION = {
  prompt: "Spread the three boxes across the row with equal space between them, stretched to full height.",
  boxes: [
    { id: "box1", label: "1", color: "#ef4444" },
    { id: "box2", label: "2", color: "#22c55e" },
    { id: "box3", label: "3", color: "#3b82f6" },
  ],
  target: {
    style: { justifyContent: "space-between", alignItems: "stretch" },
  },
  allowedProps: [
    {
      prop: "justifyContent",
      values: ["flex-start", "center", "space-between", "space-around"],
    },
    { prop: "alignItems", values: ["stretch", "center", "flex-start"] },
  ],
  solution: { justifyContent: "space-between", alignItems: "stretch" },
};

const BUILD_HTML_LIST = {
  prompt: "Drag the lines into order to build a valid unordered list with two items.",
  language: "html",
  // Deliberately out of order; the player restores `correctOrder`.
  shuffledLines: [
    { id: "l3", code: "  <li>Tea</li>" },
    { id: "l1", code: "<ul>" },
    { id: "l4", code: "</ul>" },
    { id: "l2", code: "  <li>Coffee</li>" },
  ],
  correctOrder: ["l1", "l2", "l3", "l4"],
};

// ---- Fixture definitions ---------------------------------------------------

const SUBTOPICS = [
  { name: "Flexbox Centering", order: 0, engine: "layout-match" as Engine, content: FLEXBOX_CENTERING },
  { name: "Flexbox Distribution", order: 1, engine: "layout-match" as Engine, content: FLEXBOX_DISTRIBUTION },
  { name: "Build an HTML List", order: 2, engine: "code-assembler" as Engine, content: BUILD_HTML_LIST },
];

const LEARN_CARDS = [
  `## Centering with Flexbox

A flex container aligns its children along two axes:

- \`justify-content\` controls the **main axis** (horizontal by default).
- \`align-items\` controls the **cross axis** (vertical by default).

To perfectly center a box, set **both** to \`center\`:

\`\`\`css
.container {
  display: flex;
  justify-content: center; /* horizontal */
  align-items: center;     /* vertical */
}
\`\`\``,
  `## Distributing space with Flexbox

Once items sit in a flex row, \`justify-content\` decides how the *extra* space is shared:

- \`flex-start\` — items packed at the start.
- \`center\` — items packed in the middle.
- \`space-between\` — first and last hug the edges, gaps split evenly.
- \`space-around\` — equal space around every item.

\`align-items: stretch\` makes items fill the container's height.

\`\`\`css
.container {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
}
\`\`\``,
  `## Building an HTML list

An **unordered list** uses a \`<ul>\` wrapper and one \`<li>\` per item:

\`\`\`html
<ul>
  <li>Coffee</li>
  <li>Tea</li>
</ul>
\`\`\`

Rules to remember:

- Every \`<li>\` must live **inside** the \`<ul>\`.
- Open tags come before their content; the closing \`</ul>\` comes last.`,
];

const QUIZ_QUESTIONS: Array<{
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}>[] = [
  // Flexbox Centering
  [
    {
      question: "Which property centers flex items along the horizontal (main) axis?",
      options: ["align-items", "justify-content", "text-align", "float"],
      correctIndex: 1,
      explanation: "justify-content controls positioning along the main axis, horizontal by default.",
    },
    {
      question: "To center a box both horizontally and vertically, you set justify-content: center and…",
      options: ["align-items: center", "display: block", "margin: 0", "position: absolute"],
      correctIndex: 0,
      explanation: "align-items: center handles the cross (vertical) axis, completing the centering.",
    },
    {
      question: "What must a container have for flex properties to take effect?",
      options: ["display: inline", "display: flex", "position: relative", "overflow: hidden"],
      correctIndex: 1,
      explanation: "Flexbox layout only applies to elements with display: flex (or inline-flex).",
    },
  ],
  // Flexbox Distribution
  [
    {
      question: "Which justify-content value pushes the first and last items to the edges with equal gaps between?",
      options: ["center", "space-around", "space-between", "flex-end"],
      correctIndex: 2,
      explanation: "space-between places the outer items at the edges and distributes remaining space between the rest.",
    },
    {
      question: "What does align-items: stretch do to flex items?",
      options: [
        "Centers them vertically",
        "Makes them fill the container's cross-axis size",
        "Spaces them evenly",
        "Hides overflow",
      ],
      correctIndex: 1,
      explanation: "stretch grows items to fill the container along the cross axis (full height in a row).",
    },
    {
      question: "How does space-around differ from space-between?",
      options: [
        "It adds equal space around every item, including the ends",
        "It removes all spacing",
        "It only works vertically",
        "It reverses the item order",
      ],
      correctIndex: 0,
      explanation: "space-around gives each item equal space on both sides, so the outer gaps are half the inner gaps.",
    },
  ],
  // Build an HTML List
  [
    {
      question: "Which tag creates an unordered (bulleted) list?",
      options: ["<ol>", "<ul>", "<li>", "<list>"],
      correctIndex: 1,
      explanation: "<ul> defines an unordered list; <ol> is ordered (numbered).",
    },
    {
      question: "Each item in a list is wrapped in which tag?",
      options: ["<item>", "<p>", "<li>", "<dd>"],
      correctIndex: 2,
      explanation: "<li> (list item) wraps each entry and must sit inside a <ul> or <ol>.",
    },
    {
      question: "Where must <li> elements be placed?",
      options: [
        "Inside a <ul> or <ol>",
        "Directly inside <body>",
        "Inside a <div> only",
        "Anywhere on the page",
      ],
      correctIndex: 0,
      explanation: "List items are only valid as direct children of a <ul> or <ol> container.",
    },
  ],
];

const BADGES = [
  { name: "First Win", criteria: "Complete your first game" },
  { name: "Perfect Quiz", criteria: "Answer every quiz question correctly" },
  { name: "Topic Master", criteria: "Complete all subtopics in a topic" },
];

async function main() {
  await connectDb();

  // Idempotent: wipe the content collections before re-inserting.
  await Promise.all([
    TopicModel.deleteMany({}),
    SubtopicModel.deleteMany({}),
    GameModel.deleteMany({}),
    LearnCardModel.deleteMany({}),
    QuizQuestionModel.deleteMany({}),
    BadgeModel.deleteMany({}),
  ]);

  // 1 Topic
  const topic = await TopicModel.create({ name: "Web Development", slug: "web-dev" });

  let subtopicCount = 0;
  let gameCount = 0;
  let learnCardCount = 0;
  let quizCount = 0;

  for (let i = 0; i < SUBTOPICS.length; i++) {
    const s = SUBTOPICS[i];

    const subtopic = await SubtopicModel.create({
      topicId: topic._id,
      name: s.name,
      order: s.order,
    });
    subtopicCount++;

    // Validate contentJson against the frozen engine schema BEFORE inserting.
    const contentJson = validateContent(s.engine, s.content);
    await GameModel.create({
      subtopicId: subtopic._id,
      engine: s.engine,
      contentJson,
    });
    gameCount++;

    await LearnCardModel.create({
      subtopicId: subtopic._id,
      markdown: LEARN_CARDS[i],
    });
    learnCardCount++;

    for (const q of QUIZ_QUESTIONS[i]) {
      await QuizQuestionModel.create({
        subtopicId: subtopic._id,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      });
      quizCount++;
    }
  }

  await BadgeModel.insertMany(BADGES);

  process.stdout.write(
    `Seeded fixtures: 1 topic, ${subtopicCount} subtopics, ${gameCount} games, ` +
      `${learnCardCount} learn cards, ${quizCount} quiz questions, ${BADGES.length} badges.\n`,
  );
  process.exit(0);
}

main().catch((err) => {
  process.stderr.write(`Fixture seed failed: ${String(err)}\n`);
  process.exit(1);
});
