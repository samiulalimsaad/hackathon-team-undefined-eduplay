import { createAuthClient } from 'better-auth/react'

/**
 * better-auth React client. baseURL is relative so requests go through the Vite
 * dev proxy (`/api/*` -> http://localhost:5000) — same-origin, no CORS in dev.
 */
export const authClient = createAuthClient({ baseURL: '/api/auth' })

export const { signIn, signUp, signOut, useSession } = authClient

/** SWR fetcher — always sends the auth cookie; throws on non-2xx so SWR surfaces the error. */
export const fetcher = <T>(url: string): Promise<T> =>
  fetch(url, { credentials: 'include' }).then((r) => {
    if (!r.ok) throw new Error(String(r.status))
    return r.json() as Promise<T>
  })

/** POST helper for submitting results/answers. Sends JSON + auth cookie. */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(String(r.status))
  return r.json() as Promise<T>
}
