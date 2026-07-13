import { create } from 'zustand'

/**
 * Thin auth cache. better-auth's `useSession` is the source of truth; this store
 * just holds the current user id for convenient non-hook access if needed.
 */
interface AuthState {
  userId: string | null
  setUserId: (userId: string | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  setUserId: (userId) => set({ userId }),
}))
