import {
  createBrowserHistory,
  createHashHistory,
  createMemoryHistory,
  useCanGoBack,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'
import type { ParsedLocation, RouterHistory } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import { MinisBackButtonBridge, resolveViewTransitionTypes } from './index'
import type { NavigationAdapter, ResolveViewTransitionOptions } from './index'

/** Structurally compatible with TanStack Router's `defaultViewTransition` options object. */
export interface MinisViewTransitionOptions {
  types:
    | Array<string>
    | ((locationChangeInfo: {
        fromLocation?: ParsedLocation
        toLocation: ParsedLocation
        pathChanged: boolean
        hrefChanged: boolean
        hashChanged: boolean
      }) => Array<string> | false)
}

export type MinisHistoryMode = 'browser' | 'hash' | 'memory'

export interface CreateMinisHistoryOptions {
  /** History strategy. Default `'browser'` (use `'hash'` or `'memory'` in restricted webviews). */
  mode?: MinisHistoryMode
  /** Initial entries when `mode === 'memory'`. */
  initialEntries?: string[]
  /** Optional Mini App `startParam` decoded into an initial route path for `'memory'` mode. */
  startParam?: string
  /** Mapper turning host `startParam` into a route path (e.g. `'item_42'` → `'/items/42'`). */
  resolveStartParam?: (startParam: string) => string | undefined
}

/**
 * Creates a TanStack Router history configured for desktop/PWA (`browser`) or
 * constrained Mini App hosts (`hash` / `memory` with optional `startParam` bootstrap).
 */
export function createMinisHistory(options: CreateMinisHistoryOptions = {}): RouterHistory {
  const { mode = 'browser', initialEntries, startParam, resolveStartParam } = options

  if (mode === 'hash') return createHashHistory()

  if (mode === 'memory') {
    const startPath = startParam && resolveStartParam ? resolveStartParam(startParam) : undefined
    const entries = initialEntries ?? (startPath ? ['/', startPath] : ['/'])
    return createMemoryHistory({ initialEntries: entries })
  }

  return createBrowserHistory()
}

export interface CreateMinisViewTransitionOptions extends Omit<ResolveViewTransitionOptions, 'isTab'> {
  /** Return `true` to use the peer/tab fade transition instead of directional push/pop. */
  isTabNavigation?: (info: { fromLocation?: ParsedLocation; toLocation: ParsedLocation }) => boolean
}

function readHistoryIndex(location: ParsedLocation | undefined): number | undefined {
  if (!location) return undefined
  const state = location.state as { __TSR_index?: unknown } | undefined
  return typeof state?.__TSR_index === 'number' ? state.__TSR_index : undefined
}

/** Width and motion gate: desktop (min-width 48rem), reduced motion and missing matchMedia skip transitions. */
function shouldAnimateRouteTransitions(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  if (window.matchMedia('(min-width: 48rem)').matches) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

/**
 * Returns a TanStack Router `defaultViewTransition` configuration that computes directional
 * `minis-push` / `minis-pop` / `minis-tab` View Transition types across links, programmatic
 * navigation, and browser/host Back (`popstate`).
 */
export function createMinisViewTransition(options: CreateMinisViewTransitionOptions = {}): MinisViewTransitionOptions {
  const { isTabNavigation, pushType, popType, tabType, backTransition } = options

  return {
    types: ({ fromLocation, toLocation, pathChanged }) => {
      if (!pathChanged) return false
      if (!shouldAnimateRouteTransitions()) return false
      const fromIndex = readHistoryIndex(fromLocation)
      const toIndex = readHistoryIndex(toLocation)
      const base = resolveViewTransitionTypes(fromIndex, toIndex, {
        pushType,
        popType,
        tabType,
        backTransition,
      })
      if (base === false) return false
      const backward = fromIndex !== undefined && toIndex !== undefined && toIndex < fromIndex
      if (backward || !isTabNavigation) return base
      const isTab = isTabNavigation({ fromLocation, toLocation })
      return isTab
        ? resolveViewTransitionTypes(fromIndex, toIndex, { pushType, popType, tabType, isTab: true, backTransition })
        : base
    },
  }
}

/**
 * Exposes the active TanStack Router instance through `@macrox-pro/minis`'s
 * router-agnostic `NavigationAdapter` contract.
 */
export function useTanStackNavigationAdapter(): NavigationAdapter {
  const router = useRouter()
  const canGoBack = useCanGoBack()
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  const back = useCallback(() => {
    router.history.back()
  }, [router])

  return useMemo<NavigationAdapter>(
    () => ({
      canGoBack,
      pathname,
      back,
    }),
    [canGoBack, pathname, back],
  )
}

export interface TanStackBackButtonBridgeProps {
  /** Disable back-button binding temporarily without unmounting. Default `true`. */
  enabled?: boolean
}

/**
 * Drop-in bridge connecting TanStack Router's history stack to the host LIFO back binder
 * supplied by `@macrox-pro/minis/unibridge` (native host back button or fallback slot).
 */
export function TanStackBackButtonBridge({ enabled = true }: TanStackBackButtonBridgeProps) {
  const adapter = useTanStackNavigationAdapter()
  return <MinisBackButtonBridge adapter={adapter} enabled={enabled} />
}
