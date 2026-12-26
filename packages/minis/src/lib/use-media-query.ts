import { useCallback, useMemo, useSyncExternalStore } from 'react'

/** The subscription and every snapshot read use the same live query. */
export function useMediaQuery(query: string | null, fallback: boolean) {
  const media = useMemo(
    () =>
      query && typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia(query)
        : undefined,
    [query],
  )
  const subscribe = useCallback(
    (notify: () => void) => {
      media?.addEventListener('change', notify)
      return () => media?.removeEventListener('change', notify)
    },
    [media],
  )

  return useSyncExternalStore(
    subscribe,
    () => media?.matches ?? fallback,
    () => fallback,
  )
}
