import { create } from 'zustand'

/**
 * Client-only UI preferences (reduced-motion override, sound mute). Persisted
 * to localStorage. Deliberately separate from `usePreferences`/`Preferences`
 * (server-synced, `@eduplay/schemas`) — these are cosmetic UI toggles, not
 * account/domain data, and must never be merged into that schema.
 */
const STORAGE_KEY = 'eduplay-client-prefs'

interface StoredPrefs {
  reducedMotionOverride: boolean | null
  soundMuted: boolean
  musicMuted: boolean
  musicVolume: number
  /** Whether ambient companions (e.g. the curious monkey) are enabled. */
  ambientCompanions: boolean
}

const DEFAULT_PREFS: StoredPrefs = {
  reducedMotionOverride: null,
  soundMuted: false,
  musicMuted: false,
  musicVolume: 0.7,
  ambientCompanions: true,
}

function readInitial(): StoredPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFS
    const parsed = JSON.parse(raw)
    return {
      reducedMotionOverride:
        typeof parsed.reducedMotionOverride === 'boolean'
          ? parsed.reducedMotionOverride
          : null,
      soundMuted: Boolean(parsed.soundMuted),
      musicMuted: Boolean(parsed.musicMuted),
      musicVolume:
        typeof parsed.musicVolume === 'number' && parsed.musicVolume >= 0 && parsed.musicVolume <= 1
          ? parsed.musicVolume
          : DEFAULT_PREFS.musicVolume,
      // Default true when the field is missing — old localStorage payloads
      // (pre-this-feature) opt in by default, preserving the ambient delight.
      ambientCompanions:
        typeof parsed.ambientCompanions === 'boolean'
          ? parsed.ambientCompanions
          : DEFAULT_PREFS.ambientCompanions,
    }
  } catch {
    return DEFAULT_PREFS
  }
}

function persist(prefs: StoredPrefs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
}

interface ClientPrefsState extends StoredPrefs {
  setReducedMotionOverride: (value: boolean | null) => void
  setSoundMuted: (value: boolean) => void
  setMusicMuted: (value: boolean) => void
  setMusicVolume: (value: number) => void
  setAmbientCompanions: (value: boolean) => void
}

export const useClientPrefsStore = create<ClientPrefsState>((set, get) => ({
  ...readInitial(),
  setReducedMotionOverride: (value) => {
    const next = { ...get(), reducedMotionOverride: value }
    persist(next)
    set({ reducedMotionOverride: value })
  },
  setSoundMuted: (value) => {
    const next = { ...get(), soundMuted: value }
    persist(next)
    set({ soundMuted: value })
  },
  setMusicMuted: (value) => {
    const next = { ...get(), musicMuted: value }
    persist(next)
    set({ musicMuted: value })
  },
  setMusicVolume: (value) => {
    const clamped = Math.min(1, Math.max(0, value))
    const next = { ...get(), musicVolume: clamped }
    persist(next)
    set({ musicVolume: clamped })
  },
  setAmbientCompanions: (value) => {
    const next = { ...get(), ambientCompanions: value }
    persist(next)
    set({ ambientCompanions: value })
  },
}))
