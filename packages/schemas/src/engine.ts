import { z } from "zod";
import { LayoutMatchSchema } from "./layoutMatch.js";
import { CodeAssemblerSchema } from "./codeAssembler.js";
import { BugHunterSchema } from "./bugHunter.js";
import { MemoryMatchSchema } from "./memoryMatch.js";
import { MatchConnectSchema } from "./matchConnect.js";
import { SequenceSortSchema } from "./sequenceSort.js";
import { SwapPairsSchema } from "./swapPairs.js";
import { FillTheBlankSchema } from "./fillTheBlank.js";
import { JigsawAssemblySchema } from "./jigsawAssembly.js";
import { PathConnectSchema } from "./pathConnect.js";
import { TreasureHuntSchema } from "./treasureHunt.js";
import { MazeExplorerSchema } from "./mazeExplorer.js";
import { HiddenObjectChallengeSchema } from "./hiddenObjectChallenge.js";
import { SequenceBuilderSchema } from "./sequenceBuilder.js";
import { SortCategorizeSchema } from "./sortCategorize.js";
import { PitStopOrderSchema } from "./pitStopOrder.js";
import { CircuitWireSchema } from "./circuitWire.js";
import { BananaSplitRaceSchema } from "./bananaSplitRace.js";
import { LaneRacerSchema } from "./laneRacer.js";

/**
 * Engine registry — each engine is a fixed frontend template; content is
 * AI-generated JSON validated by the engine's Zod schema. Adding content =
 * inserting a new JSON doc, never touching engine code.
 *
 * Adding a NEW engine is a data-driven, 6-seam operation (nothing else changes):
 *   1. a content+result schema file in this package,
 *   2. register it below (ENGINES, ENGINE_SCHEMAS, ENGINE_CATEGORIES) and in the
 *      envelope union (envelope.ts),
 *   3. a server scoring case (apps/backend/src/lib/scoring.ts),
 *   4. a prompt builder (apps/backend/src/lib/ai/prompts/*),
 *   5. a React component (apps/frontend/src/components/games/*),
 *   6. an EngineRenderer case (apps/frontend/src/components/games/EngineRenderer.tsx).
 */
export const ENGINES = [
  "layout-match",
  "code-assembler",
  "bug-hunter",
  "memory-match",
  "match-connect",
  "sequence-builder",
  "sort-categorize",
  "sequence-sort",
  "swap-pairs",
  "fill-the-blank",
  "jigsaw-assembly",
  "path-connect",
  "treasure-hunt",
  "maze-explorer",
  "hidden-object-challenge",
  "pit-stop-order",
  "circuit-wire",
  "banana-split-race",
  "lane-racer",
] as const;
export type Engine = (typeof ENGINES)[number];
export const EngineSchema = z.enum(ENGINES);

/** Engine metadata for UI display — name, description, emoji icon, and how-to-play instructions. */
export const ENGINE_META: Record<Engine, { name: string; description: string; icon: string; howToPlay: { en: string; bn: string } }> = {
  "layout-match": {
    name: "Layout Match",
    description: "Set CSS flex properties to match a target layout",
    icon: "📐",
    howToPlay: {
      en: "Look at the target layout on the right. Use the dropdown menus to set CSS flex properties (like justify-content, align-items, flex-direction) on the left panel. Match the properties until your layout looks exactly like the target. Press Submit when you're ready!",
      bn: "ডান পাশে Target Layout দেখুন। বাম পাশের প্যানেলে Dropdown থেকে CSS flex property (justify-content, align-items, flex-direction) সেট করুন। যতক্ষণ না আপনার Layout একদম Target-এর মতো হয়, ততক্ষণ প্রোপার্টি বদলাতে থাকুন। রেডি হলে Submit করুন!",
    },
  },
  "code-assembler": {
    name: "Code Assembler",
    description: "Drag and drop shuffled code lines into the correct order",
    icon: "🧩",
    howToPlay: {
      en: "The code lines are shuffled! Read them carefully and figure out the correct order. Drag and drop each line to rearrange them. Think about what should come first, second, and so on. When the code looks right, press Submit!",
      bn: "Code-এর লাইনগুলো এলোমেলো হয়ে আছে! মন দিয়ে পড়ুন, বুঝে নিন সঠিক অর্ডার কোনটা। প্রতিটা লাইন Drag করে সাজিয়ে ফেলুন। ভাবুন—কোনটা আগে, কোনটা পরে। Code ঠিক মনে হলেই Submit করুন!",
    },
  },
  "bug-hunter": {
    name: "Bug Hunter",
    description: "Find and click the broken line of code",
    icon: "🐛",
    howToPlay: {
      en: "Read all the code lines carefully. One of them has a bug or error! Find the wrong line and click on it. The bug could be a typo, wrong logic, or missing part. Click the buggy line, then press Submit!",
      bn: "সব Code Line ভালোভাবে পড়ুন। এর মধ্যে একটাতে Bug লুকিয়ে আছে! ভুল Line-টা খুঁজে বের করে Click করুন। Bug হতে পারে একটা Typo, ভুল Logic, বা কোনো অংশ Missing। Buggy Line-এ Click করে Submit করুন!",
    },
  },
  "memory-match": {
    name: "Memory Match",
    description: "Flip cards to find matching concept pairs",
    icon: "🧠",
    howToPlay: {
      en: "Click on a card to flip it and see what's on it. Then click another card. If they match, they stay face up! If not, they flip back. Remember where each card is. Keep flipping until you find all the matching pairs!",
      bn: "একটা Card-এ Click করে উল্টে দেখুন কী আছে। এরপর আরেকটা Card-এ Click করুন। মিলে গেলে Card দুটো খোলা থেকে যাবে! না মিললে আবার উল্টে যাবে। কোন Card কোথায় ছিল, মনে রাখুন। সব জোড়া মিলিয়ে ফেলা পর্যন্ত খেলতে থাকুন!",
    },
  },
  "match-connect": {
    name: "Match Connect",
    description: "Link items between two columns by clicking pairs",
    icon: "🔗",
    howToPlay: {
      en: "You'll see two columns of items. Click an item from the left column, then click its matching item from the right column. A line will connect them! Keep connecting all the correct pairs until everything is linked.",
      bn: "দুটো Column-এ Item দেখতে পাবেন। বাম দিক থেকে একটা Item-এ Click করুন, তারপর ডান দিক থেকে তার জোড়া Item-এ Click করুন। একটা লাইন দিয়ে দুটো যুক্ত হয়ে যাবে! সব সঠিক জোড়া না মেলা পর্যন্ত এভাবে Connect করতে থাকুন।",
    },
  },
  "sequence-builder": {
    name: "Sequence Builder",
    description: "Reorder shuffled steps to match how the code actually runs",
    icon: "🔢",
    howToPlay: {
      en: "The steps of a program are out of order! Read each step and think about the correct sequence. Drag and drop the steps to rearrange them in the right order. Think about what happens first, second, and third. When the sequence is correct, press Submit!",
      bn: "একটা Program-এর Step গুলো এলোমেলো হয়ে আছে! প্রতিটা Step পড়ুন, ভাবুন সঠিক Order কোনটা। Drag করে Step গুলো ঠিক জায়গায় বসান। ভাবুন—কোনটা প্রথমে, কোনটা তারপর। Sequence ঠিক হয়ে গেলে Submit করুন!",
    },
  },
  "sort-categorize": {
    name: "Sort & Categorize",
    description: "Drag items into the correct category bucket",
    icon: "🗂️",
    howToPlay: {
      en: "You'll see a set of items and category buckets. Read each item, think about which category it belongs to, then drag it into the correct bucket. Make sure every item ends up in the right place!",
      bn: "কিছু Item আর Category Bucket দেখতে পাবেন। প্রতিটা Item পড়ুন, ভাবুন কোন Category-তে পড়ে, তারপর সঠিক Bucket-এ Drag করে ফেলুন। খেয়াল রাখুন, প্রতিটা Item যেন ঠিক জায়গায় যায়!",
    },
  },
  "sequence-sort": {
    name: "Sequence Sort",
    description: "Drag shuffled steps into order on the conveyor belt",
    icon: "🎢",
    howToPlay: {
      en: "Steps are on a conveyor belt but in the wrong order! Drag each step left or right to put them in the correct sequence. Think about the order of operations. When everything is in the right order, press Submit!",
      bn: "Step গুলো Conveyor Belt-এ আছে, কিন্তু ভুল Order-এ! প্রতিটা Step বামে বা ডানে Drag করে সঠিক জায়গায় বসান। Operation-এর Order-টা মাথায় রাখুন। সব ঠিক হয়ে গেলে Submit করুন!",
    },
  },
  "swap-pairs": {
    name: "Swap Pairs",
    description: "Click two tiles to swap them until the grid is solved",
    icon: "🔀",
    howToPlay: {
      en: "The tiles are in the wrong positions! Click one tile, then click another to swap them. Keep swapping pairs until every tile is in its correct spot. Think about where each tile should go. When the grid looks solved, press Submit!",
      bn: "Tile গুলো ভুল জায়গায় বসানো আছে! একটা Tile-এ Click করুন, তারপর আরেকটায় Click করে দুটো Swap করুন। প্রতিটা Tile ঠিক জায়গায় না বসা পর্যন্ত Swap করতে থাকুন। ভাবুন কোন Tile কোথায় যাবে। Grid সমাধান হয়ে গেলে Submit করুন!",
    },
  },
  "fill-the-blank": {
    name: "Fill the Blank",
    description: "Drag the correct word or code token into each blank",
    icon: "📝",
    howToPlay: {
      en: "You'll see sentences or code with blank spaces. Below are the words or tokens to fill in. Drag the correct one into each blank. Read carefully — each blank has only one right answer!",
      bn: "বাক্য বা Code-এ Blank জায়গা দেখতে পাবেন। নিচে কিছু Word বা Token দেওয়া থাকবে। প্রতিটা Blank-এ সঠিকটা Drag করে বসান। মন দিয়ে পড়ুন—প্রতিটা Blank-এর একটাই সঠিক উত্তর আছে!",
    },
  },
  "jigsaw-assembly": {
    name: "Jigsaw Assembly",
    description: "Drag each piece from the tray onto its matching slot",
    icon: "🧷",
    howToPlay: {
      en: "You have puzzle pieces in a tray and empty slots on the board. Look at each piece, find where it fits, and drag it to the matching slot. Each piece has a unique shape or pattern. Fill all the slots to complete the picture!",
      bn: "Tray-তে Puzzle-এর টুকরো আছে আর Board-এ খালি Slot। প্রতিটা টুকরো দেখুন, বুঝুন কোথায় বসবে, তারপর ঠিক Slot-এ Drag করুন। প্রতিটা টুকরোর নিজস্ব আকার বা প্যাটার্ন আছে। সব Slot পূরণ করে ছবিটা সম্পূর্ণ করুন!",
    },
  },
  "path-connect": {
    name: "Path Connect",
    description: "Explore the fog and tap your way to the end before your energy runs out",
    icon: "🕸️",
    howToPlay: {
      en: "You start at one node and can only see the nodes right next to you — the rest is hidden in fog. Read each node's label and tap the one that continues the correct path. Each tap costs energy, so a wrong turn burns your limited budget. If you run out of energy before reaching the end, reset and try again with what you learned.",
      bn: "আপনি একটা Node থেকে শুরু করবেন, শুধু পাশের Node গুলো দেখতে পাবেন — বাকিটা কুয়াশায় ঢাকা। প্রতিটা Node-এর Label পড়ে সঠিক পথের পরের Node-এ Tap করুন। প্রতিটা Tap-এ Energy খরচ হয়, তাই ভুল পথে গেলে Energy কমে যাবে। শেষে পৌঁছানোর আগে Energy শেষ হয়ে গেলে Reset করে আবার চেষ্টা করুন।",
    },
  },
  "treasure-hunt": {
    name: "Treasure Hunt",
    description: "Tap hidden clues around the scene and solve the mystery",
    icon: "🗺️",
    howToPlay: {
      en: "Look around the scene for hidden clues — each one is a hotspot you can tap. Tap a clue to reveal what it says. If the clues must be found in a specific order, only the next correct clue will react — wrong taps won't reveal anything. Use the Hint button if you're stuck (it costs some points). Once every clue is found, press Submit!",
      bn: "Scene-এর মধ্যে লুকানো Clue খুঁজে বের করুন — প্রতিটা একটা Hotspot, Tap করা যায়। Tap করলে Clue-টা কী বলছে দেখতে পাবেন। যদি নির্দিষ্ট Order-এ খুঁজতে হয়, শুধু পরের সঠিক Clue-টাই Tap করলে কাজ করবে — ভুল জায়গায় Tap করলে কিছু দেখাবে না। আটকে গেলে Hint বাটন ব্যবহার করুন (এতে কিছু Point কমে যাবে)। সব Clue পেয়ে গেলে Submit করুন!",
    },
  },
  "maze-explorer": {
    name: "Maze Explorer",
    description: "Walk a grid maze whose cells are labeled with the topic's steps — every step you take is a concept",
    icon: "🧭",
    howToPlay: {
      en: "You start at the S tile. Every walkable cell is labeled with a step or region of the topic you're learning (for example, the JS Event Loop maze is labeled Sync Code → Web API → Microtask Queue → Event Loop → Render). Click a neighboring tile to step onto it — you can only move up, down, left, or right into open cells. Avoid the red trap tiles! Gold star tiles are bonus collectibles — grab them for extra points. Reach the E tile before you run out of moves, then press Submit!",
      bn: "আপনি S Tile থেকে শুরু করবেন। প্রতিটা খোলা Cell-এ আপনি যে Topic শিখছেন তার একেকটা Step বা Region-এর নাম লেখা থাকবে (যেমন JS Event Loop Maze-এ লেখা থাকবে Sync Code → Web API → Microtask Queue → Event Loop → Render)। পাশের একটা Tile-এ Click করলে সেখানে যাবেন — শুধু উপর, নিচ, ডান বা বামে খোলা Cell-এ যেতে পারবেন। লাল Trap Tile এড়িয়ে চলুন! সোনালি তারকা Tile গুলো Bonus Collectible — এগুলো নিলে বাড়তি Point পাবেন। Move শেষ হওয়ার আগে E Tile-এ পৌঁছে Submit করুন!",
    },
  },
  "hidden-object-challenge": {
    name: "Hidden Object Challenge",
    description: "Spot every target object hidden among the decoys in the scene",
    icon: "🔍",
    howToPlay: {
      en: "Read the list of objects you need to find. Look carefully around the scene and click on each one when you spot it — found objects light up green. Clicking the wrong object or empty space counts as a misclick, so look before you click! Find every target object, then press Submit.",
      bn: "কোন Object গুলো খুঁজতে হবে তার List পড়ুন। Scene-এ ভালোভাবে খুঁজুন, খুঁজে পেলে Click করুন — পাওয়া Object সবুজ হয়ে জ্বলে উঠবে। ভুল Object বা খালি জায়গায় Click করলে সেটা Misclick হিসেবে গোনা হবে, তাই Click করার আগে ভালো করে দেখুন! সব Target Object খুঁজে পেলে Submit করুন।",
    },
  },
  "pit-stop-order": {
    name: "Pit Stop Order",
    description: "Drag shuffled pit-crew steps into the correct race-day order",
    icon: "🏎️",
    howToPlay: {
      en: "The race car just pulled into the pit! Drag each pit-crew step (jacking up, removing the wheel, putting on the new tire, etc.) into the right order on the conveyor belt. When every step is in the right place, press Submit to send the car back on track!",
      bn: "Race Car Pit-এ ঢুকেছে! প্রতিটা Pit-Crew Step (Car তোলা, চাকা খোলা, নতুন চাকা লাগানো, ইত্যাদি) Conveyor Belt-এ সঠিক Order-এ Drag করে বসান। সব Step ঠিক জায়গায় বসলে Submit করে Car-টাকে আবার Track-এ পাঠান!",
    },
  },
  "circuit-wire": {
    name: "Circuit Wire",
    description: "Wire each component to its matching output on the circuit board",
    icon: "🔌",
    howToPlay: {
      en: "Look at the circuit board. On the left are components (resistors, chips, etc.); on the right are their output values. Drag a right-side output onto the component it belongs to — a green wire lights up. Wire every component correctly, then press Submit!",
      bn: "Circuit Board-টা দেখুন। বাম পাশে Component (Resistor, Chip, ইত্যাদি); ডান পাশে তাদের Output Value। ডান পাশের Output-টা যে Component-এর, সেখানে Drag করে বসান — সবুজ Wire জ্বলে উঠবে। সব Component সঠিকভাবে Wire করে Submit করুন!",
    },
  },
  "banana-split-race": {
    name: "Banana Split Race",
    description: "Answer each question fast to push your monkey down the race track",
    icon: "🐒",
    howToPlay: {
      en: "Your monkey is racing down the jungle track! Read the question, then tap an answer. A correct answer pushes the monkey forward and adds bananas. A wrong answer makes the monkey stumble and lose bananas. Reach the finish line before you run out — the faster you go, the more bananas you collect!",
      bn: "আপনার বানর Jungle Track-এ Race করছে! Question পড়ুন, তারপর একটা Answer-এ Tap করুন। সঠিক Answer বানরকে সামনে এগিয়ে দেয় এবং Banana যোগ হয়। ভুল Answer-এ বানর হোঁচট খেয়ে Banana হারায়। Finish Line-এ পৌঁছানোর আগে শেষ হয়ে গেলে আর পারবেন না — যত দ্রুত যাবেন, তত বেশি Banana পাবেন!",
    },
  },
  "lane-racer": {
    name: "Lane Racer",
    description: "Pick the right lane at every junction to keep the car on the track",
    icon: "🛣️",
    howToPlay: {
      en: "The car is racing down a multi-lane road. A question appears at every junction — read it and tap the lane you think is correct. Pick the right lane and the car speeds forward; pick wrong and it crashes. Survive every junction and finish the race, then press Submit!",
      bn: "Car Multi-Lane Road-এ Race করছে। প্রতিটা Junction-এ একটা Question আসবে — পড়ুন এবং আপনার মতো সঠিক Lane-এ Tap করুন। সঠিক Lane-এ Car সামনে এগিয়ে যায়; ভুল Lane-এ Car Crash করে। সব Junction পার করে Race শেষ করে Submit করুন!",
    },
  },
};

/** Map engine -> its content Zod schema. Used by the seed script (validate
 * before insert) and the frontend (validate before render), single source. */
export const ENGINE_SCHEMAS = {
  "layout-match": LayoutMatchSchema,
  "code-assembler": CodeAssemblerSchema,
  "bug-hunter": BugHunterSchema,
  "memory-match": MemoryMatchSchema,
  "match-connect": MatchConnectSchema,
  "sequence-builder": SequenceBuilderSchema,
  "sort-categorize": SortCategorizeSchema,
  "sequence-sort": SequenceSortSchema,
  "swap-pairs": SwapPairsSchema,
  "fill-the-blank": FillTheBlankSchema,
  "jigsaw-assembly": JigsawAssemblySchema,
  "path-connect": PathConnectSchema,
  "treasure-hunt": TreasureHuntSchema,
  "maze-explorer": MazeExplorerSchema,
  "hidden-object-challenge": HiddenObjectChallengeSchema,
  "pit-stop-order": PitStopOrderSchema,
  "circuit-wire": CircuitWireSchema,
  "banana-split-race": BananaSplitRaceSchema,
  "lane-racer": LaneRacerSchema,
} as const;

/**
 * Category taxonomy — a layer ABOVE engines. Each engine belongs to one or more
 * player-facing categories (the kinds of games a user says they enjoy). User
 * preferences pick categories; `selectEngine` maps those to a concrete engine.
 * Additive metadata only — the frozen engine contract is untouched. Adding a
 * category = extend CATEGORIES + tag engines in ENGINE_CATEGORIES.
 */
export const CATEGORIES = [
  "puzzle",
  "action",
  "card",
  "memory",
  "logic",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const CategorySchema = z.enum(CATEGORIES);

/** Engine -> the categories it satisfies. Drives preference-based selection. */
export const ENGINE_CATEGORIES: Record<Engine, readonly Category[]> = {
  "layout-match": ["puzzle", "logic"],
  "code-assembler": ["puzzle", "logic", "card"],
  "bug-hunter": ["logic", "action"],
  "memory-match": ["memory", "card"],
  "match-connect": ["puzzle", "logic", "card"],
  "sequence-builder": ["logic", "puzzle", "card", "memory"],
  "sort-categorize": ["puzzle", "logic", "action", "memory"],
  "sequence-sort": ["puzzle", "logic", "action"],
  "swap-pairs": ["puzzle", "logic", "card"],
  "fill-the-blank": ["puzzle", "logic", "memory"],
  "jigsaw-assembly": ["puzzle", "logic", "action"],
  "path-connect": ["puzzle", "logic", "action", "memory"],
  "treasure-hunt": ["puzzle", "logic", "action"],
  "maze-explorer": ["action", "logic", "puzzle"],
  "hidden-object-challenge": ["puzzle", "memory", "action"],
  "pit-stop-order": ["action", "logic"],
  "circuit-wire": ["action", "logic"],
  "banana-split-race": ["action", "memory"],
  "lane-racer": ["action", "logic"],
} as const;

/** Discriminated union of { engine, content } — the inner core wrapped by the
 * universal envelope (see envelope.ts) and stored in game content. */
export const GameContentSchema = z.discriminatedUnion("engine", [
  z.object({ engine: z.literal("layout-match"), content: LayoutMatchSchema }),
  z.object({ engine: z.literal("code-assembler"), content: CodeAssemblerSchema }),
  z.object({ engine: z.literal("bug-hunter"), content: BugHunterSchema }),
  z.object({ engine: z.literal("memory-match"), content: MemoryMatchSchema }),
  z.object({ engine: z.literal("match-connect"), content: MatchConnectSchema }),
  z.object({ engine: z.literal("sequence-builder"), content: SequenceBuilderSchema }),
  z.object({ engine: z.literal("sort-categorize"), content: SortCategorizeSchema }),
  z.object({ engine: z.literal("sequence-sort"), content: SequenceSortSchema }),
  z.object({ engine: z.literal("swap-pairs"), content: SwapPairsSchema }),
  z.object({ engine: z.literal("fill-the-blank"), content: FillTheBlankSchema }),
  z.object({ engine: z.literal("jigsaw-assembly"), content: JigsawAssemblySchema }),
  z.object({ engine: z.literal("path-connect"), content: PathConnectSchema }),
  z.object({ engine: z.literal("treasure-hunt"), content: TreasureHuntSchema }),
  z.object({ engine: z.literal("maze-explorer"), content: MazeExplorerSchema }),
  z.object({ engine: z.literal("hidden-object-challenge"), content: HiddenObjectChallengeSchema }),
  z.object({ engine: z.literal("pit-stop-order"), content: PitStopOrderSchema }),
  z.object({ engine: z.literal("circuit-wire"), content: CircuitWireSchema }),
  z.object({ engine: z.literal("banana-split-race"), content: BananaSplitRaceSchema }),
  z.object({ engine: z.literal("lane-racer"), content: LaneRacerSchema }),
]);
export type GameContent = z.infer<typeof GameContentSchema>;
