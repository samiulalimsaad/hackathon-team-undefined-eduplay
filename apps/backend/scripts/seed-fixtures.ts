// ============================================================================
// OFFLINE FIXTURES SEED — no AI, no network. Wipes the content collections and
// inserts a hand-authored, beginner-appropriate slice of EduPlay content so the
// app has real data to render locally.
//
// Content is stored as the metadata/content SPLIT: each game is a searchable
// GameMetadata doc pointing (contentRef) at a heavy GameContent doc that holds a
// universal envelope. Inner content is validated against the frozen engine schema
// before it is wrapped. Run with `pnpm db:seed:fixtures`.
// ============================================================================
import "dotenv/config";
import { ENGINE_SCHEMAS, makeEnvelope, type Engine } from "@eduplay/schemas";
import { connectDb } from "../src/lib/db.js";
import {
  TopicModel,
  SubtopicModel,
  GameModel,
  GameMetadataModel,
  GameContentModel,
  LearnCardModel,
  QuizQuestionModel,
  BadgeModel,
  SelfAssessmentQuestionModel,
} from "../src/models/index.js";

type Difficulty = "easy" | "medium" | "hard";

/** Validate contentJson against the frozen engine schema, throwing on mismatch. */
function validateContent(engine: Engine, contentJson: unknown): unknown {
  return ENGINE_SCHEMAS[engine].parse(contentJson);
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
  prompt: "Drag the lines into order to build a valid unordered list with three items.",
  language: "html",
  // Deliberately out of order; the player restores `correctOrder`.
  shuffledLines: [
    { id: "l3", code: "  <li>Tea</li>" },
    { id: "l1", code: "<ul>" },
    { id: "l5", code: "  <li>Juice</li>" },
    { id: "l4", code: "</ul>" },
    { id: "l2", code: "  <li>Coffee</li>" },
  ],
  correctOrder: ["l1", "l2", "l3", "l5", "l4"],
};

const HTML_TAG_MEMORY = {
  prompt: "Flip the cards and match each HTML tag to what it does.",
  pairs: [
    { id: "p1", a: { type: "text" as const, value: "<a>" }, b: { type: "text" as const, value: "Hyperlink" } },
    { id: "p2", a: { type: "text" as const, value: "<img>" }, b: { type: "text" as const, value: "Image" } },
    { id: "p3", a: { type: "text" as const, value: "<ul>" }, b: { type: "text" as const, value: "Unordered list" } },
    { id: "p4", a: { type: "emoji" as const, value: "🔗" }, b: { type: "text" as const, value: "Link tag" } },
  ],
};

const BOX_MODEL_CONNECT = {
  prompt: "Connect each CSS term to what it controls.",
  left: [
    { id: "l1", label: "margin" },
    { id: "l2", label: "padding" },
    { id: "l3", label: "border" },
    { id: "l4", label: "width" },
    { id: "l5", label: "content" },
  ],
  right: [
    { id: "r1", label: "Space outside the element" },
    { id: "r2", label: "Space inside, around the content" },
    { id: "r3", label: "The line around the padding" },
    { id: "r4", label: "The content box's horizontal size" },
    { id: "r5", label: "The element's actual text/media" },
  ],
  solution: [
    { leftId: "l1", rightId: "r1" },
    { leftId: "l2", rightId: "r2" },
    { leftId: "l3", rightId: "r3" },
    { leftId: "l4", rightId: "r4" },
    { leftId: "l5", rightId: "r5" },
  ],
};

const TREASURE_HUNT_CSS_SELECTORS = {
  prompt: "Find the CSS selector types hidden in the room, in the order they win specificity.",
  scene: { background: "linear-gradient(135deg, #1e293b, #334155)", theme: "study room" },
  mode: "sequential" as const,
  clues: [
    { id: "clue-tag", clueText: "The simplest selector — just an element name like `div`.", hotspot: { x: 20, y: 30 }, order: 1, hintText: "Look near the bookshelf for something plain and generic." },
    { id: "clue-class", clueText: "Written with a dot, like `.card` — reusable across many elements.", hotspot: { x: 55, y: 60 }, order: 2, hintText: "Check the desk drawer for something marked with a dot." },
    { id: "clue-id", clueText: "Written with a hash, like `#header` — unique to one element.", hotspot: { x: 80, y: 25 }, order: 3, hintText: "Look up high, near the lamp, for something one-of-a-kind." },
  ],
};

const MAZE_JS_EVENT_LOOP = {
  prompt: "Walk the JS Event Loop from Sync Code to Render, grabbing the Microtask star if you can.",
  grid: [
    ["path", "path", "wall", "wall", "wall"],
    ["wall", "path", "collectible", "wall", "wall"],
    ["wall", "trap", "path", "path", "wall"],
    ["wall", "wall", "wall", "path", "wall"],
    ["wall", "wall", "wall", "path", "path"],
  ] as const,
  cellLabels: [
    ["Sync", "Web API", "", "", ""],
    ["", "Promise", "Microtask", "", ""],
    ["", "Blocking I/O", "Microtask", "Callback Queue", ""],
    ["", "", "", "Event Loop", ""],
    ["", "", "", "Event Loop", "Render"],
  ],
  start: { x: 0, y: 0 },
  end: { x: 4, y: 4 },
  collectibles: [{ x: 2, y: 1 }],
  moveLimit: 12,
};

const HIDDEN_OBJECT_HTML_TAGS = {
  prompt: "Find every block-level HTML tag hiding in the scene.",
  scene: { background: "linear-gradient(135deg, #0f172a, #1e3a8a)" },
  objects: [
    { id: "obj-div", label: "<div>", bounds: { x: 10, y: 15, w: 12, h: 12 } },
    { id: "obj-p", label: "<p>", bounds: { x: 40, y: 50, w: 12, h: 12 } },
    { id: "obj-ul", label: "<ul>", bounds: { x: 70, y: 20, w: 12, h: 12 } },
    { id: "obj-span", label: "<span>", bounds: { x: 25, y: 70, w: 12, h: 12 } },
    { id: "obj-a", label: "<a>", bounds: { x: 60, y: 65, w: 12, h: 12 } },
  ],
  targets: ["obj-div", "obj-p", "obj-ul"],
};

// ---- Fixture definitions ---------------------------------------------------

const SUBTOPICS: Array<{
  name: string;
  order: number;
  engine: Engine;
  difficulty: Difficulty;
  content: unknown;
}> = [
  { name: "Flexbox Centering", order: 0, engine: "layout-match", difficulty: "easy", content: FLEXBOX_CENTERING },
  { name: "Flexbox Distribution", order: 1, engine: "layout-match", difficulty: "medium", content: FLEXBOX_DISTRIBUTION },
  { name: "Build an HTML List", order: 2, engine: "code-assembler", difficulty: "easy", content: BUILD_HTML_LIST },
  { name: "HTML Tag Match", order: 3, engine: "memory-match", difficulty: "easy", content: HTML_TAG_MEMORY },
  { name: "The CSS Box Model", order: 4, engine: "match-connect", difficulty: "easy", content: BOX_MODEL_CONNECT },
  { name: "CSS Selector Types", order: 5, engine: "treasure-hunt", difficulty: "medium", content: TREASURE_HUNT_CSS_SELECTORS },
  { name: "The JS Event Loop", order: 6, engine: "maze-explorer", difficulty: "medium", content: MAZE_JS_EVENT_LOOP },
  { name: "Block vs Inline HTML Tags", order: 7, engine: "hidden-object-challenge", difficulty: "easy", content: HIDDEN_OBJECT_HTML_TAGS },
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
  `## Common HTML tags

HTML is built from **elements**, each written as a tag. A few you'll use constantly:

- \`<a>\` — a **hyperlink** to another page or resource.
- \`<img>\` — embeds an **image**.
- \`<ul>\` — an **unordered (bulleted) list**.
- \`<p>\` — a **paragraph** of text.

Knowing what each tag *renders* is the first step to reading and writing HTML.`,
  `## The CSS box model

Every element is a box made of nested layers, from the inside out:

1. **content** — the text/image itself.
2. **padding** — space *inside* the box, around the content.
3. **border** — a line wrapping the padding.
4. **margin** — space *outside* the box, pushing other elements away.

\`\`\`css
.card {
  padding: 16px;          /* inner breathing room */
  border: 1px solid #ccc; /* the outline */
  margin: 24px;           /* gap to neighbours */
}
\`\`\``,
  `## CSS selector specificity

Selectors win in this order, weakest to strongest:

1. **type selectors** — \`div\`, \`p\` — match by tag name.
2. **class selectors** — \`.card\` — match by class attribute, reusable.
3. **id selectors** — \`#header\` — match one unique element.

When two rules conflict, the more specific selector wins, regardless of
where it appears in the stylesheet.`,
  `## The JavaScript event loop

JavaScript runs one thing at a time on a single **call stack**. When you call
an async function (like \`setTimeout\` or a Promise), it doesn't block the
stack — it waits in a queue:

1. **Call stack** — runs synchronous code, one frame at a time.
2. **Microtask queue** — Promise callbacks, drained after the current stack empties.
3. **Task queue** — timers/events, run one per loop tick.

The **event loop** keeps checking: is the stack empty? If so, run the next
microtask, then the next task.`,
  `## Block vs. inline HTML elements

Every HTML element is either **block-level** or **inline**:

- **Block-level** — starts on its own line and takes the full width available.
  Examples: \`<div>\`, \`<p>\`, \`<ul>\`.
- **Inline** — sits within a line of text, only as wide as its content.
  Examples: \`<span>\`, \`<a>\`.

Knowing the difference helps you predict how elements will lay out before
you write any CSS.`,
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
  // HTML Tag Match
  [
    {
      question: "Which tag creates a hyperlink?",
      options: ["<link>", "<a>", "<href>", "<nav>"],
      correctIndex: 1,
      explanation: "<a> (anchor) creates a hyperlink; its href attribute sets the destination.",
    },
    {
      question: "Which tag embeds an image?",
      options: ["<img>", "<image>", "<picture>", "<src>"],
      correctIndex: 0,
      explanation: "<img> embeds an image; its src points to the file and alt describes it.",
    },
    {
      question: "What does the <p> tag represent?",
      options: ["A page", "A paragraph", "A panel", "A parameter"],
      correctIndex: 1,
      explanation: "<p> defines a paragraph of text.",
    },
  ],
  // The CSS Box Model
  [
    {
      question: "Which property adds space OUTSIDE an element, pushing neighbours away?",
      options: ["padding", "border", "margin", "outline"],
      correctIndex: 2,
      explanation: "margin is the outermost layer — space between this box and others.",
    },
    {
      question: "Which property adds space INSIDE the box, between the content and the border?",
      options: ["margin", "padding", "gap", "inset"],
      correctIndex: 1,
      explanation: "padding is the inner space around the content, inside the border.",
    },
    {
      question: "From innermost to outermost, the box-model order is…",
      options: [
        "content, padding, border, margin",
        "margin, border, padding, content",
        "content, border, padding, margin",
        "padding, content, margin, border",
      ],
      correctIndex: 0,
      explanation: "Content sits inside padding, wrapped by the border, with margin outside it all.",
    },
  ],
  // CSS Selector Types
  [
    {
      question: "Which selector type has the highest specificity?",
      options: ["Type selector (div)", "Class selector (.card)", "Id selector (#header)", "They're all equal"],
      correctIndex: 2,
      explanation: "Id selectors are the most specific of the three, matching exactly one element.",
    },
    {
      question: "Which selector would you use to style every <p> on the page the same way?",
      options: ["#header", ".card", "p", "*"],
      correctIndex: 2,
      explanation: "A bare type selector like `p` matches every element with that tag name.",
    },
  ],
  // The JS Event Loop
  [
    {
      question: "Which runs first once the call stack is empty: a queued microtask or a queued task (e.g. setTimeout)?",
      options: ["The task", "The microtask", "They always run at the exact same time", "Neither runs automatically"],
      correctIndex: 1,
      explanation: "Microtasks (like Promise callbacks) are drained before the event loop moves on to the next task.",
    },
    {
      question: "What does the call stack do?",
      options: [
        "Stores queued network requests",
        "Runs synchronous code one frame at a time",
        "Only stores Promise callbacks",
        "Renders the DOM",
      ],
      correctIndex: 1,
      explanation: "The call stack executes synchronous JavaScript, one function frame at a time.",
    },
  ],
  // Block vs Inline HTML Tags
  [
    {
      question: "Which of these is a block-level element?",
      options: ["<span>", "<a>", "<div>", "<b>"],
      correctIndex: 2,
      explanation: "<div> is block-level — it takes the full available width and starts on its own line.",
    },
    {
      question: "What's true of an inline element like <span>?",
      options: [
        "It always starts on a new line",
        "It's only as wide as its content",
        "It can't be styled with CSS",
        "It must be inside a <ul>",
      ],
      correctIndex: 1,
      explanation: "Inline elements sit within the flow of text and only take up as much width as their content.",
    },
  ],
];

const SELF_ASSESSMENT_QUESTIONS: Array<{
  question: string;
  levels: Array<{ score: number; description: string }>;
}> = [
  {
    question: "Have Student learning problems?",
    levels: [
      { score: 1, description: "I face significant learning problems. I struggle to understand the materials and need immediate help or a different approach to catch up." },
      { score: 2, description: "I have frequent learning difficulties, but I am slowly figuring things out. I need some guidance to overcome these hurdles." },
      { score: 3, description: "I have a normal learning pace. I occasionally face challenges, but nothing I can't handle. I am doing okay." },
      { score: 4, description: "I rarely face learning problems. I grasp new concepts quickly and can study quite effectively on my own." },
      { score: 5, description: "I have absolutely no learning problems. I understand complex topics exceptionally fast and often find the learning process effortless." },
    ],
  },
  {
    question: "Have skills?",
    levels: [
      { score: 1, description: "I currently lack the necessary skills for my level. I need serious attention and training to build a foundation." },
      { score: 2, description: "My skills are basic and still developing. I am actively learning but not quite confident in applying them yet." },
      { score: 3, description: "I have an adequate skill level. I can do what is expected of me without much trouble." },
      { score: 4, description: "I am highly skilled. I can apply what I've learned effectively and consistently produce very good results." },
      { score: 5, description: "My skills are exceptional and go far beyond the basic requirements. I can easily solve advanced problems and even help others learn." },
    ],
  },
  {
    question: "Is the student consistent in learning?",
    levels: [
      { score: 1, description: "I am very inconsistent with my studies. I struggle to stick to a routine, frequently procrastinate, and often leave things to the last minute. I need to seriously focus on building a daily habit." },
      { score: 2, description: "I try to maintain a study schedule, but I frequently break it. I am working on being more disciplined, but I still have periods where I lose focus and fall behind." },
      { score: 3, description: "I am moderately consistent. I follow my routine most of the time, complete my assignments when expected, and generally keep up with my studies, even if I have an occasional off day." },
      { score: 4, description: "I am highly consistent and reliable. I stick to a structured study routine almost every day, manage my time well, and maintain a steady, continuous pace of learning." },
      { score: 5, description: "I am exceptionally disciplined and consistent. Continuous learning is a deeply ingrained daily habit for me, and I stay entirely focused on my goals without ever needing outside motivation." },
    ],
  },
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
    GameModel.deleteMany({}), // legacy collection (deprecated)
    GameMetadataModel.deleteMany({}),
    GameContentModel.deleteMany({}),
    LearnCardModel.deleteMany({}),
    QuizQuestionModel.deleteMany({}),
    BadgeModel.deleteMany({}),
    SelfAssessmentQuestionModel.deleteMany({}),
  ]);

  // 1 Topic
  const topic = await TopicModel.create({ name: "Web Development", slug: "web-dev" });

  let subtopicCount = 0;
  let gameCount = 0;
  let learnCardCount = 0;
  let quizCount = 0;
  let selfAssessmentCount = 0;

  for (let i = 0; i < SUBTOPICS.length; i++) {
    const s = SUBTOPICS[i];

    // Unrestricted: play.ts falls through to all active GameShells, so
    // selectEngine() actually has a pool to vary across (matches seed-topics.ts).
    const subtopic = await SubtopicModel.create({
      topicId: topic._id,
      name: s.name,
      order: s.order,
      validEngines: [],
    });
    subtopicCount++;

    // Validate inner content, wrap in a universal envelope, then store the
    // metadata/content split (searchable meta -> heavy envelope via contentRef).
    const content = validateContent(s.engine, s.content);
    const envelope = makeEnvelope(s.engine, content, {
      meta: { title: s.name },
      rewards: { xp: 10 },
      localization: { language: "en" },
    });

    const contentDoc = await GameContentModel.create({ envelopeJson: envelope });
    await GameMetadataModel.create({
      title: s.name,
      slug: `${topic.slug}-${slugify(s.name)}`,
      description: `A ${s.engine} game for "${s.name}".`,
      engine: s.engine,
      topicId: topic._id,
      subtopicId: subtopic._id,
      difficulty: s.difficulty,
      estimatedDuration: 60,
      status: "published",
      language: "en",
      version: 1,
      schemaVersion: envelope.schemaVersion,
      aiModel: "authored",
      contentRef: contentDoc._id,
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

    for (const q of SELF_ASSESSMENT_QUESTIONS) {
      await SelfAssessmentQuestionModel.create({
        subtopicId: subtopic._id,
        question: q.question,
        levels: q.levels,
      });
      selfAssessmentCount++;
    }
  }

  await BadgeModel.insertMany(BADGES);

  process.stdout.write(
    `Seeded fixtures: 1 topic, ${subtopicCount} subtopics, ${gameCount} games ` +
      `(metadata+content split), ${learnCardCount} learn cards, ${quizCount} quiz ` +
      `questions, ${selfAssessmentCount} self-assessment questions, ${BADGES.length} badges.\n`,
  );
  process.exit(0);
}

main().catch((err) => {
  process.stderr.write(`Fixture seed failed: ${String(err)}\n`);
  process.exit(1);
});
