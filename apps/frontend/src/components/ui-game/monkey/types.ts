import type { AmbientCharacter, Side } from "../ambientCharacters";

/** Finite state machine phases for the monkey companion. */
export type MonkeyPhase =
    | "hidden"
    | "peeking"
    | "idle"
    | "reacting"
    | "hiding"
    | "cooldown";

/** Events that trigger FSM transitions. */
export type MonkeyEvent =
    | "SCHEDULE"
    | "MOUSE_HOVER"
    | "CLICK"
    | "OBSERVE_COMPLETE"
    | "HIDE_COMPLETE"
    | "COOLDOWN_COMPLETE";

/** Personality behaviors randomly chosen per spawn. */
export type MonkeyBehavior =
    | "blink"
    | "lookAround"
    | "shake"
    | "wave"
    | "scratch"
    | "tiltHead"
    | "curious"
    | "startled";

/**
 * Full state snapshot emitted by the manager.
 * React subscribes to this and passes it to the renderer.
 */
export interface MonkeyStateSnapshot {
    phase: MonkeyPhase;
    /** Unique id for this spawn — React `key` for AnimatePresence. */
    id?: string;
    character?: AmbientCharacter;
    side?: Side;
    /** 0–1 normalized position along the chosen edge. */
    vertical?: number;
    behavior?: MonkeyBehavior;
    /** `performance.now()` timestamps for animation phases. */
    timestamps?: {
        enterAt: number;
        observeAt: number;
        exitAt: number;
        endAt: number;
    };
    /** Horizontal look direction: -1 = away, 0 = neutral, +1 = toward. */
    lookDir?: -1 | 0 | 1;
    reducedMotion: boolean;
}

/** Configuration for the monkey companion. All fields have defaults. */
export interface MonkeyCompanionConfig {
    /** Master switch. The React layer also gates on `ambientCompanions` user pref. */
    enabled: boolean;
    /** Lower bound for the gap between spawns (ms). */
    minIntervalMs: number;
    /** Upper bound for the gap between spawns (ms). */
    maxIntervalMs: number;
    /** Lower bound for the enter/exit tween duration (ms). */
    minPeekMs: number;
    /** Upper bound for the enter/exit tween duration (ms). */
    maxPeekMs: number;
    /** Lower bound for the "at peak, observing" duration (ms). */
    minObserveMs: number;
    /** Upper bound for the "at peak, observing" duration (ms). */
    maxObserveMs: number;
    /** Cooldown after a click escape before the next spawn (ms). */
    cooldownMinMs: number;
    /** Cooldown after a click escape before the next spawn (ms). */
    cooldownMaxMs: number;
    /** Distance (px) from the monkey edge to trigger a startled reaction. */
    hoverProximityPx: number;
    /** Weighted probability for each behavior. Higher = more likely. */
    behaviorWeights: Record<MonkeyBehavior, number>;
    /** Pool of characters the manager can pick from on each spawn. */
    characters: ReadonlyArray<AmbientCharacter>;
}

/** Sensible defaults — quiet, surprising, never busy. */
export const DEFAULT_COMPANION_CONFIG: MonkeyCompanionConfig = {
    enabled: true,
    minIntervalMs: 15_000,
    maxIntervalMs: 30_000,
    minPeekMs: 800,
    maxPeekMs: 1400,
    minObserveMs: 2500,
    maxObserveMs: 4500,
    cooldownMinMs: 60_000,
    cooldownMaxMs: 180_000,
    hoverProximityPx: 80,
    behaviorWeights: {
        blink: 30,
        lookAround: 25,
        shake: 15,
        tiltHead: 10,
        wave: 8,
        scratch: 7,
        curious: 3,
        startled: 2,
    },
    characters: [],
};
