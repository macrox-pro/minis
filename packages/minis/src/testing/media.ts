import { vi } from 'vitest'

type MatchMediaState = {
  md?: boolean
  reducedMotion?: boolean
}

type Listener = EventListenerOrEventListenerObject

/**
 * Controllable `window.matchMedia` stub for jsdom tests. Every `min-width`
 * query maps to the explicit `md` state: this intentionally covers both the
 * Minis 48rem breakpoint and the Playground 64rem breakpoint, so only pass
 * supported width queries. The reduced-motion query uses `reducedMotion`.
 */
export function stubMatchMedia(initial: MatchMediaState = {}) {
  const state = { md: false, reducedMotion: false, ...initial }
  const queries = new Map<string, { listeners: Set<Listener>; list: MediaQueryList }>()

  const matchesFor = (query: string) => {
    if (query.includes('prefers-reduced-motion')) return state.reducedMotion
    if (query.includes('min-width')) return state.md
    return false
  }

  const matchMedia = vi.fn((query: string) => {
    let entry = queries.get(query)
    if (entry == null) {
      const listeners = new Set<Listener>()
      const list = {
        get matches() {
          return matchesFor(query)
        },
        media: query,
        onchange: null,
        addEventListener(type: string, listener: Listener | null) {
          if (type === 'change' && listener != null) listeners.add(listener)
        },
        removeEventListener(type: string, listener: Listener | null) {
          if (type === 'change' && listener != null) listeners.delete(listener)
        },
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      } as unknown as MediaQueryList
      entry = { listeners, list }
      queries.set(query, entry)
    }
    return entry.list
  })

  vi.stubGlobal('matchMedia', matchMedia)

  return {
    matchMedia,
    set(next: MatchMediaState) {
      const mdChanged = next.md !== undefined && next.md !== state.md
      const reducedChanged = next.reducedMotion !== undefined && next.reducedMotion !== state.reducedMotion
      Object.assign(state, next)
      for (const [query, entry] of queries) {
        const affectsWidth = query.includes('min-width')
        const affectsReduced = query.includes('prefers-reduced-motion')
        if ((mdChanged && affectsWidth) || (reducedChanged && affectsReduced)) {
          const event = { matches: matchesFor(query), media: query } as MediaQueryListEvent
          for (const listener of Array.from(entry.listeners)) {
            if (typeof listener === 'function') listener(event)
            else listener.handleEvent(event)
          }
        }
      }
    },
    listenerCount(query: string) {
      return queries.get(query)?.listeners.size ?? 0
    },
  }
}
