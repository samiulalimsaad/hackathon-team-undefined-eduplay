/**
 * Minimal Web Audio synth: no licensed assets, just oscillator blips.
 * AudioContext is created lazily on first beep — browsers block audio
 * construction/autoplay before a user gesture.
 */
let sharedCtx: AudioContext | null = null

function getContext(): AudioContext {
  if (!sharedCtx) {
    sharedCtx = new AudioContext()
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume()
  }
  return sharedCtx
}

export interface BeepStep {
  freq: number
  durationMs: number
  type?: OscillatorType
  /** Slide frequency to this value over the step's duration instead of holding steady. */
  toFreq?: number
}

function beepStep(ctx: AudioContext, startAt: number, step: BeepStep) {
  const { freq, durationMs, type = 'sine', toFreq } = step
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const durationSec = durationMs / 1000

  osc.type = type
  osc.frequency.setValueAtTime(freq, startAt)
  if (toFreq) {
    osc.frequency.exponentialRampToValueAtTime(toFreq, startAt + durationSec)
  }

  gain.gain.setValueAtTime(0.08, startAt)
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec)

  osc.connect(gain).connect(ctx.destination)
  osc.start(startAt)
  osc.stop(startAt + durationSec)
}

/** Play one beep, or a short sequence of steps back-to-back (for chimes/sweeps). */
export function beep(step: BeepStep | BeepStep[]) {
  try {
    const ctx = getContext()
    const steps = Array.isArray(step) ? step : [step]
    let cursor = ctx.currentTime
    for (const s of steps) {
      beepStep(ctx, cursor, s)
      cursor += s.durationMs / 1000
    }
  } catch {
    // Web Audio unavailable (unsupported browser, blocked context) — fail silent.
  }
}
