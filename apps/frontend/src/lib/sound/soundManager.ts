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

/**
 * Architecture-only sound registry. No audio assets ship this pass — `play`
 * is a no-op stub so every trigger call-site can be wired now, and real
 * playback (e.g. an `Audio`/Howler-backed registry keyed by `SoundEventId`)
 * can be dropped in later without touching component code.
 */
export class SoundManager {
  private muted = false

  setMuted(muted: boolean) {
    this.muted = muted
  }

  play(eventId: SoundEventId) {
    if (this.muted) return
    // Intentionally a no-op — see class doc. Swap in real playback here.
    if (import.meta.env.DEV) {
      console.debug(`[sound] play("${eventId}")`)
    }
  }
}
