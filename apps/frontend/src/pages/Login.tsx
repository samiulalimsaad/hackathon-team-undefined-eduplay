import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { authClient, useSession } from '../api/client'
import { GameButton, GlassPanel } from '../components/ui-game'

type Mode = 'signin' | 'signup'

/** Email/password auth screen with a toggle between sign in and sign up. */
export function Login() {
  const navigate = useNavigate()
  const { data: session, isPending } = useSession()
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isSignup = mode === 'signup'

  if (!isPending && session && session.user.isAnonymous !== true) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = isSignup
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password })
      if (res.error) {
        setError(res.error.message ?? 'Authentication failed')
        return
      }
      navigate({ to: '/' })
    } catch (err) {
      setError(String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center px-6 py-12 text-foreground">
      <GlassPanel className="w-full max-w-sm p-8" glow="gold">
        <h1 className="font-display text-2xl font-black tracking-wide">
          <span className="bg-gradient-to-b from-gold to-glow-gold bg-clip-text text-transparent [-webkit-text-stroke:1px_rgb(var(--wood-border))]">
            EduPlay
          </span>
        </h1>
        <p className="mt-1 text-sm text-cream/85">
          {isSignup ? 'Create an account to start learning.' : 'Welcome back.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isSignup && (
            <div className="space-y-1">
              <label htmlFor="name" className="text-sm text-cream">
                Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream outline-none focus:border-primary"
              />
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="email" className="text-sm text-cream">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="text-sm text-cream">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              className="w-full rounded-xl border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream outline-none focus:border-primary"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <GameButton
            type="submit"
            variant="primary"
            silent
            disabled={submitting}
            className="w-full"
          >
            {submitting
              ? 'Please wait…'
              : isSignup
                ? 'Sign up'
                : 'Sign in'}
          </GameButton>
        </form>

        <p className="mt-6 text-center text-sm text-cream/85">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(isSignup ? 'signin' : 'signup')
              setError(null)
            }}
            className="font-medium text-neon-cyan hover:underline"
          >
            {isSignup ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </GlassPanel>
    </div>
  )
}

export default Login
