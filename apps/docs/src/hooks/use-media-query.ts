import { useCallback, useMemo, useSyncExternalStore } from 'react'

/** Subscribe to a CSS media query with a server/fallback snapshot. */
export function useMediaQuery(query: string, fallback: boolean): boolean {
  const media = useMemo(
    () =>
      typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query) : undefined,
    [query],
  )
  const subscribe = useCallback(
    (onChange: () => void) => {
      media?.addEventListener('change', onChange)
      return () => media?.removeEventListener('change', onChange)
    },
    [media],
  )
  return useSyncExternalStore(
    subscribe,
    () => media?.matches ?? fallback,
    () => fallback,
  )
}
