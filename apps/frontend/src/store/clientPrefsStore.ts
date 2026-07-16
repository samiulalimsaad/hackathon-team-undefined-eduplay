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
}

function readInitial(): StoredPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { reducedMotionOverride: null, soundMuted: false }
    const parsed = JSON.parse(raw)
    return {
      reducedMotionOverride:
        typeof parsed.reducedMotionOverride === 'boolean'
          ? parsed.reducedMotionOverride
          : null,
      soundMuted: Boolean(parsed.soundMuted),
    }
  } catch {
    return { reducedMotionOverride: null, soundMuted: false }
  }
}

function persist(prefs: StoredPrefs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
}

interface ClientPrefsState extends StoredPrefs {
  setReducedMotionOverride: (value: boolean | null) => void
  setSoundMuted: (value: boolean) => void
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
}))
