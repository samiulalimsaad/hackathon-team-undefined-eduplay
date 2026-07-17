import { createAuthClient } from 'better-auth/react'
import { anonymousClient } from 'better-auth/client/plugins'

/**
 * better-auth React client. baseURL must be absolute (better-auth rejects a bare
 * path), so we build it from the page origin — requests still hit the same origin
 * and go through the Vite dev proxy (`/api/*` -> http://localhost:5000), no CORS.
 */
export const authClient = createAuthClient({
  baseURL: `${window.location.origin}/api/auth`,
  plugins: [anonymousClient()],
})

export const { signIn, signUp, signOut, useSession } = authClient

/** SWR fetcher — always sends the auth cookie; throws on non-2xx so SWR surfaces the error. */
export const fetcher = <T>(url: string): Promise<T> =>
  fetch(url, { credentials: 'include' }).then((r) => {
    if (!r.ok) throw new Error(String(r.status))
    return r.json() as Promise<T>
  })

/** POST helper for submitting results/answers. Sends JSON + auth cookie. */
export async function postJson<T>(
  url: string,
  body: unknown,
  method: 'POST' | 'PUT' = 'POST',
): Promise<T> {
  const r = await fetch(url, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!r.ok) {
    // Surface the server's { error } message when present, else the status.
    const msg = await r
      .json()
      .then((d: { error?: string }) => d?.error)
      .catch(() => undefined)
    throw new Error(msg ?? String(r.status))
  }
  return r.json() as Promise<T>
}

/** DELETE helper. Sends the auth cookie, expects no response body (204). */
export async function deleteJson(url: string): Promise<void> {
  const r = await fetch(url, { method: 'DELETE', credentials: 'include' })
  if (!r.ok) {
    const msg = await r
      .json()
      .then((d: { error?: string }) => d?.error)
      .catch(() => undefined)
    throw new Error(msg ?? String(r.status))
  }
}
