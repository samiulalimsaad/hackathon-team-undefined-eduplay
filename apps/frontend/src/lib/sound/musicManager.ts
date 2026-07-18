// bg music sits quieter relative to the one-shot stings at any given user volume.
const BG_VOLUME_RATIO = 0.5
const STING_VOLUME_RATIO = 1

export interface MusicSources {
  bgSrc: string
  startSrc: string
  finishSrc: string
}

/**
 * Sample-based music/stings: a looping background track that ducks out for a
 * game-start sting, stays out through the game-finish sting and the
 * results/learn screens, and only resumes once the caller explicitly leaves
 * that screen (via `resumeBackground()`).
 */
export class MusicManager {
  private muted = false
  private volume = 0.7
  private bg: HTMLAudioElement
  private sting: HTMLAudioElement
  private finishSrc: string
  private startSrc: string
  /** Intent: should bg be audibly playing right now (independent of whether it actually is)? */
  private bgShouldPlay = false

  constructor({ bgSrc, startSrc, finishSrc }: MusicSources) {
    this.startSrc = startSrc
    this.finishSrc = finishSrc

    this.bg = new Audio(bgSrc)
    this.bg.loop = true

    this.sting = new Audio()
    this.sting.loop = true

    this.applyVolume()
  }

  private applyVolume() {
    this.bg.volume = this.volume * BG_VOLUME_RATIO
    this.sting.volume = this.volume * STING_VOLUME_RATIO
  }

  /** User-facing volume, 0-1. */
  setVolume(volume: number) {
    this.volume = Math.min(1, Math.max(0, volume))
    this.applyVolume()
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (muted) {
      this.bg.pause()
      this.sting.pause()
    } else if (this.bgShouldPlay && this.sting.paused) {
      void this.bg.play().catch(() => {})
    }
  }

  /** Start the background loop (call once on mount / first user gesture). */
  start() {
    this.bgShouldPlay = true
    if (this.muted) return
    void this.bg.play().catch(() => {})
  }

  /**
   * Browsers block `play()` before any user gesture on the page. Call this
   * from a real gesture handler (first click/keydown/pointerdown) — once the
   * bg loop successfully plays from a gesture, browsers allow later
   * gesture-less `play()` calls on any audio element for the rest of the
   * page's lifetime, so this alone is enough to unlock the stings too.
   */
  unlock() {
    this.reassertBg()
  }

  playGameStart() {
    if (this.muted) return
    this.bgShouldPlay = false
    this.bg.pause()
    this.sting.src = this.startSrc
    this.sting.currentTime = 0
    void this.sting.play().catch(() => {})
  }

  playGameFinish() {
    if (this.muted) return
    this.sting.src = this.finishSrc
    this.sting.currentTime = 0
    void this.sting.play().catch(() => {})
  }

  /** Resume the bg loop after the caller navigates away from the results/learn screen. */
  resumeBackground() {
    this.bgShouldPlay = true
    this.sting.pause()
    if (this.muted) return
    void this.bg.play().catch(() => {})
  }

  /**
   * Re-assert bg playback if it should be playing but isn't — browsers can
   * silently pause background/muted-tab audio for power saving (e.g. after
   * the user mutes then unmutes the tab from the browser's own UI, which
   * bypasses all of the app's own mute/play calls). Safe to call anytime;
   * cheap no-op when nothing needs fixing. Call on visibility/focus changes
   * and periodically as a watchdog.
   */
  reassertBg() {
    if (this.muted || !this.bgShouldPlay) return
    if (this.bg.paused) {
      void this.bg.play().catch(() => {})
    }
  }

  /**
   * Stop and detach both audio elements. A playing `<audio>` element is kept
   * alive by the browser even with no JS references to it, so this must be
   * called on unmount (e.g. Vite HMR remounting the provider) — otherwise the
   * old bg loop keeps looping forever underneath a newly created one.
   */
  dispose() {
    this.bg.pause()
    this.bg.removeAttribute('src')
    this.sting.pause()
    this.sting.removeAttribute('src')
  }
}
