import { beep, type BeepStep } from './toneSynth'

export type SoundEventId =
  | 'button-click'
  | 'card-flip'
  | 'match-success'
  | 'mismatch'
  | 'combo'
  | 'victory'
  | 'achievement-unlock'
  | 'level-up'
  | 'page-transition'
  | 'terminal-focus'
  | 'terminal-lock'
  | 'terminal-error'
  | 'toggle-switch'
  | 'tile-hover'
  | 'wildcard-select'
  | 'launch-charge'

/** Per-event synth presets. Swap any entry for real sample playback later without touching call sites. */
const PRESETS: Record<SoundEventId, BeepStep | BeepStep[]> = {
  'button-click': { freq: 520, durationMs: 60, type: 'square' },
  'card-flip': { freq: 440, durationMs: 90, type: 'triangle' },
  'match-success': [
    { freq: 660, durationMs: 80, type: 'sine' },
    { freq: 880, durationMs: 100, type: 'sine' },
  ],
  mismatch: { freq: 180, durationMs: 150, type: 'sawtooth', toFreq: 110 },
  combo: [
    { freq: 700, durationMs: 60, type: 'square' },
    { freq: 900, durationMs: 60, type: 'square' },
    { freq: 1100, durationMs: 80, type: 'square' },
  ],
  victory: [
    { freq: 523, durationMs: 120, type: 'sine' },
    { freq: 659, durationMs: 120, type: 'sine' },
    { freq: 784, durationMs: 200, type: 'sine' },
  ],
  'achievement-unlock': [
    { freq: 784, durationMs: 100, type: 'triangle' },
    { freq: 988, durationMs: 160, type: 'triangle' },
  ],
  'level-up': [
    { freq: 440, durationMs: 90, type: 'triangle' },
    { freq: 587, durationMs: 90, type: 'triangle' },
    { freq: 740, durationMs: 160, type: 'triangle' },
  ],
  'page-transition': { freq: 300, durationMs: 220, type: 'sine', toFreq: 900 },
  'terminal-focus': { freq: 780, durationMs: 45, type: 'sine' },
  'terminal-lock': [
    { freq: 600, durationMs: 70, type: 'sine' },
    { freq: 900, durationMs: 110, type: 'sine' },
  ],
  'terminal-error': { freq: 220, durationMs: 200, type: 'sawtooth', toFreq: 90 },
  'toggle-switch': { freq: 400, durationMs: 50, type: 'square' },
  'tile-hover': { freq: 900, durationMs: 30, type: 'sine' },
  'wildcard-select': [
    { freq: 500, durationMs: 60, type: 'triangle' },
    { freq: 750, durationMs: 60, type: 'triangle' },
    { freq: 1000, durationMs: 90, type: 'triangle' },
  ],
  'launch-charge': { freq: 200, durationMs: 260, type: 'sawtooth', toFreq: 760 },
}

/**
 * Synth-backed sound registry — small Web Audio oscillator blips, no licensed
 * assets. `PRESETS` is the only place that knows how an event sounds; swap an
 * entry for real sample playback later without touching any call site.
 */
export class SoundManager {
  private muted = false
  /** True for the remainder of the current click's bubble phase after any explicit play(). */
  private manualPending = false

  setMuted(muted: boolean) {
    this.muted = muted
  }

  play(eventId: SoundEventId) {
    if (this.muted) return
    beep(PRESETS[eventId])
    this.manualPending = true
    setTimeout(() => {
      this.manualPending = false
    }, 0)
  }

  /**
   * Called by the global click fallback (see SoundProvider) to check whether
   * this click already triggered an explicit play() further down the bubble
   * — if so, consume the flag and skip the generic click sound.
   */
  consumeManualPending(): boolean {
    const was = this.manualPending
    this.manualPending = false
    return was
  }
}
