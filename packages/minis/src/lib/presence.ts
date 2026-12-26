import { useEffect, useState } from 'react'

const EXIT_MS = 200

function usePresence(open: boolean, duration = EXIT_MS) {
  const [mounted, setMounted] = useState(open)

  if (open && !mounted) {
    setMounted(true)
  }

  useEffect(() => {
    if (open || !mounted) return undefined
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    const wait = reducedMotion ? 0 : duration
    const timer = window.setTimeout(() => setMounted(false), wait)
    return () => window.clearTimeout(timer)
  }, [duration, mounted, open])

  return { mounted: open || mounted, state: open ? ('open' as const) : ('closed' as const) }
}

export { usePresence }
