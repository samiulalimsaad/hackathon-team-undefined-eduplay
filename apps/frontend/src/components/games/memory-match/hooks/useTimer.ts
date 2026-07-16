import { useCallback, useEffect, useRef, useState } from 'react'

interface UseTimerOptions {
  onTick?: (elapsedMs: number) => void
}

interface UseTimerReturn {
  elapsedMs: number
  start: () => void
  stop: () => void
  reset: () => void
  formatted: string
}

/** Lightweight timer hook — starts/stops with requestAnimationFrame for accuracy. */
export function useTimer(options: UseTimerOptions = {}): UseTimerReturn {
  const { onTick } = options
  const [elapsedMs, setElapsedMs] = useState(0)
  const startRef = useRef<number | null>(null)
  const rafRef = useRef<number>(0)
  const offsetRef = useRef(0)

  const tick = useCallback(() => {
    if (startRef.current === null) return
    const now = performance.now()
    const elapsed = offsetRef.current + (now - startRef.current)
    setElapsedMs(elapsed)
    onTick?.(elapsed)
    rafRef.current = requestAnimationFrame(tick)
  }, [onTick])

  const start = useCallback(() => {
    if (startRef.current !== null) return
    startRef.current = performance.now()
    rafRef.current = requestAnimationFrame(tick)
  }, [tick])

  const stop = useCallback(() => {
    if (startRef.current === null) return
    offsetRef.current += performance.now() - startRef.current
    startRef.current = null
    cancelAnimationFrame(rafRef.current)
  }, [])

  const reset = useCallback(() => {
    startRef.current = null
    offsetRef.current = 0
    setElapsedMs(0)
    cancelAnimationFrame(rafRef.current)
  }, [])

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const seconds = Math.floor(elapsedMs / 1000)
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const formatted = `${mins}:${secs.toString().padStart(2, '0')}`

  return { elapsedMs, start, stop, reset, formatted }
}
