# Jungle Topic Map — Design Spec

Date: 2026-07-17

## Problem

`TopicSelect.tsx` and the QuickPlay category picker were just rebuilt on a shared `Tree` component (`apps/frontend/src/components/ui-game/Tree.tsx`), but the result reads as a traditional website accordion/list — expandable rows with a chevron — despite living inside an established "wood-plank jungle arcade HUD" game theme. It doesn't feel like a game environment. This spec redesigns the visual/interaction layer without touching the data model (still Topic → Subtopic, `categories` still a derived per-subtopic tag set — see prior handoff doc `docs/prompts/tree-selector-handoff.md` for full data-model context).

## Goals

- `TopicSelect` (the home route, `/`) becomes a jungle level-map: topics as connected path nodes, not an accordion list.
- The `Tree` component's row styling (branches and leaves) becomes mission-card styled (bordered tile, glow-on-select, icon-forward, hover lift) instead of plain list rows — this automatically upgrades QuickPlay's Category → Engine picker too, since it already uses `Tree`.
- No backend changes. No new data entities. Subtopics still come from `useTopics()`, categories still derived client-side same as today.
- Keep the existing category filter bar above the map, unchanged in behavior.

## Non-goals

- Subtopics do NOT become additional path nodes (200 subtopics as map nodes is unusable). They stay as an in-place expand panel per topic node.
- QuickPlay's category tree gets the row reskin only — no path/map layout added there (a quick in-form picker doesn't need a progression map metaphor).
- No changes to navigation targets, lock/complete/progress semantics, or the `GET /api/topics` response shape.

## Design

### 1. `Tree.tsx` reskin (shared by TopicMap's expand panel and QuickPlay)

Branch and leaf rows are restyled to match the existing `MissionTile` visual language already used elsewhere in the app (`apps/frontend/src/components/ui-game/MissionTile.tsx`):
- `rounded-xl border-2` tile surface, icon-forward layout (icon left, label + meta stacked right).
- Idle: `border-wood-border/40 bg-black/10 opacity-80`.
- Selected/expanded: `border-primary bg-primary/20 shadow-glow` + gold corner brackets (the four `absolute` corner-bracket spans `MissionTile` already renders on `selected`).
- Hover: `whileHover={{ y: -4, scale: 1.02 }}`, `whileTap={{ scale: 0.97 }}` (reuse `staggerItem` variant + these motion props, matching `MissionTile`).
- Locked leaves keep `opacity-40 cursor-not-allowed`, no hover lift.
- Tag chips (`tags` prop) and `meta` slot behavior are unchanged — only the container styling and motion changes.

This is a targeted restyle of the existing `TreeBranch`/`TreeLeaf` internals in `Tree.tsx`; the `TreeNode`/`Tree` public API (`nodes`, `onLeafSelect`, `defaultExpanded`) does not change, so `MissionTypeSelector.tsx` requires no edits.

### 2. New `TopicMap` component

New file: `apps/frontend/src/components/ui-game/TopicMap.tsx`.

```ts
interface TopicMapNode {
  id: string
  label: string
  icon: string
  locked: boolean
  completed: boolean
  progress: number          // 0..1, completedCount/total for this topic
  subtopics: TreeNode[]      // rendered via <Tree> inside the expand panel
}

function TopicMap(props: {
  topics: TopicMapNode[]
  onLeafSelect: (node: TreeNode) => void
}): JSX.Element
```

- **Layout:** topics render as a vertical zig-zag trail — alternating left/right horizontal offset per node (CSS, e.g. `even:translate-x-[-20%] odd:translate-x-[20%]` within a centered column, capped on mobile to a straight line via a breakpoint). An SVG path drawn behind the nodes (absolutely positioned, `viewBox` sized to the trail's rendered height, recomputed via a ref + `ResizeObserver` or a simpler fixed-waypoint SVG path through each node's `(x, y)` — implementation detail for the plan) connects node centers with a dashed line.
- **Node marker:** circular/hex button, ~64–80px, using the same icon set (`TOPIC_ICONS` cycle already in `TopicSelect.tsx`).
  - Locked: desaturated, `opacity-40`, small 🔒 badge, path segment leading into it rendered muted/gray.
  - Unlocked (not completed): `neon-cyan` glow ring, gentle pulse animation (reuse `hudScan`-style or a new simple `boxShadow` pulse via `framer-motion` `animate` loop).
  - Completed: `gold` ring + ✓ badge, path segment leading into it rendered gold/bright.
- **Expand panel:** tapping an unlocked/completed node toggles an inline panel anchored below (or beside, on wide viewports) that node — `AnimatePresence` + `panelUnlock` variant (already in `lib/motion/variants.ts`) for the reveal. Panel content is `<Tree nodes={node.subtopics} onLeafSelect={props.onLeafSelect} />` — the same reskinned leaf rows, now inside the map instead of a flat list. Only one topic's panel open at a time (opening a new one closes the previous) to keep the map readable.
- **Background:** the map sits over the existing `AnimatedBackground` (already rendered by `AppShell`) — no new background component needed, just ensure `TopicMap`'s container is transparent so the ambient jungle gradient shows through, and reduce/remove the individual `GlassPanel` wood-plank card backgrounds that currently give each row its own opaque panel (those made it read as a list of website cards).

### 3. `TopicSelect.tsx` rewire

- Keep `useTopics()`, `useState<activeCategory>`, and the category filter chip bar exactly as they are today.
- Replace the `treeNodes: TreeNode[]` construction + `<Tree nodes={treeNodes} .../>` render with a `TopicMapNode[]` construction (same filtering-by-category logic, same `locked`/`completed`/`bestScore` passthrough) + `<TopicMap topics={...} onLeafSelect={...} />`.
- Empty-state ("no subtopics match category") message logic carries over unchanged.

### 4. Reduced motion / accessibility

- Path pulse and hover-lift animations must respect the existing `useReducedMotion()` hook pattern already used elsewhere (e.g. `WildcardTile`, `QuickPlay`) — skip continuous pulse/rotation animations when reduced motion is active, keep instant state changes.
- Node buttons remain real `<button>` elements with `aria-expanded` on the toggle and `disabled` on locked nodes, same as today's leaf semantics.

## Data flow

Unchanged: `GET /api/topics` → `useTopics()` → client-side category union + per-topic filtering → render. No new API calls, no new backend fields.

## Testing / verification

- `pnpm --filter frontend exec tsc --noEmit` and `pnpm --filter frontend lint` clean.
- Manual: load `/`, confirm trail renders with correct lock/complete/progress states per topic, tap a node to expand its subtopic panel, filter by category and confirm panel contents update, click an unlocked subtopic and confirm navigation to `/play/$subtopicId` still works.
- Manual: load `/quickplay`, confirm the Category → Engine tree now renders as mission-card tiles instead of plain rows, existing select/navigate behavior unchanged.
- Check `prefers-reduced-motion` (OS setting or the app's reduced-motion toggle if present) disables the pulse/parallax animations without breaking layout.
