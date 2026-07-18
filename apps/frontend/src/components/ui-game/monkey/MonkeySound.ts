import { beep, type BeepStep } from '../../../lib/sound/toneSynth'
import { useClientPrefsStore } from '../../../store/clientPrefsStore'

/** Monkey-specific sound presets using the existing Web Audio synth. */
const MONKEY_PRESETS: Record<string, BeepStep | BeepStep[]> = {
  peek: { freq: 400, durationMs: 80, type: 'sine', toFreq: 600 },
  giggle: [
    { freq: 800, durationMs: 50, type: 'sine' },
    { freq: 1000, durationMs: 70, type: 'sine' },
  ],
  hmm: { freq: 300, durationMs: 150, type: 'triangle', toFreq: 350 },
  startle: { freq: 800, durationMs: 100, type: 'sawtooth', toFreq: 200 },
  hide: { freq: 500, durationMs: 60, type: 'sine', toFreq: 300 },
}

/**
 * Play a monkey sound effect. Respects the global mute setting.
 * Uses the same Web Audio synth as the rest of the app.
 */
export function playMonkeySound(eventId: keyof typeof MONKEY_PRESETS): void {
  const { soundMuted } = useClientPrefsStore.getState()
  if (soundMuted) return
  try {
    beep(MONKEY_PRESETS[eventId])
  } catch {
    // Web Audio unavailable — fail silent
  }
}
