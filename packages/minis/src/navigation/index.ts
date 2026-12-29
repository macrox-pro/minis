import { useHostBackButton } from '../hooks/use-host-back-button'

export type NavigationDirection = 'push' | 'pop' | 'replace' | 'none'

/**
 * Router-agnostic navigation contract consumed by `@macrox-pro/minis`.
 * Any router (TanStack Router, React Router, custom stack) can adapt to this interface.
 */
export interface NavigationAdapter {
  readonly canGoBack: boolean
  readonly pathname: string
  readonly direction?: NavigationDirection
  back(): void
}

/** View Transition type identifiers paired with `src/styles/transitions.css`. */
export const MINIS_VIEW_TRANSITIONS = Object.freeze({
  push: 'minis-push',
  pop: 'minis-pop',
  tab: 'minis-tab',
})

export interface ResolveViewTransitionOptions {
  /** Custom transition type used when navigating forward. Default `'minis-push'`. */
  pushType?: string
  /** Custom transition type used when navigating backward. Default `'minis-pop'`. */
  popType?: string
  /** Custom transition type used for peer/tab switches. Default `'minis-tab'`. */
  tabType?: string
  /** Treat this transition as a peer tab switch rather than a stack push/pop. */
  isTab?: boolean
}

/**
 * Pure helper mapping numeric history indices (or route depths) to directional
 * CSS View Transition types, returning `false` when no transition should run.
 */
export function resolveViewTransitionTypes(
  fromIndex: number | undefined,
  toIndex: number | undefined,
  options: ResolveViewTransitionOptions = {},
): string[] | false {
  const {
    pushType = MINIS_VIEW_TRANSITIONS.push,
    popType = MINIS_VIEW_TRANSITIONS.pop,
    tabType = MINIS_VIEW_TRANSITIONS.tab,
    isTab = false,
  } = options

  if (isTab) return [tabType]
  if (fromIndex === undefined || toIndex === undefined) return false
  if (!Number.isFinite(fromIndex) || !Number.isFinite(toIndex) || fromIndex === toIndex) return false

  return toIndex > fromIndex ? [pushType] : [popType]
}

export interface MinisBackButtonBridgeProps {
  adapter: NavigationAdapter
  /** Disable back-button binding temporarily without unmounting. Default `true`. */
  enabled?: boolean
}

/**
 * Connects a router-agnostic `NavigationAdapter` to the host LIFO back binder supplied by
 * `@macrox-pro/minis/unibridge`. Without that integration it is a safe no-op.
 * Overlays mounted deeper in the React tree naturally intercept back presses first.
 */
export function MinisBackButtonBridge({ adapter, enabled = true }: MinisBackButtonBridgeProps) {
  return useHostBackButton(() => adapter.back(), enabled && adapter.canGoBack)
}
