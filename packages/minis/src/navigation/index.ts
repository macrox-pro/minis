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
  /**
   * Allow a View Transition when history moves backward (`toIndex < fromIndex`).
   * Defaults to `false`: Back, host Back and edge-swipe traversals skip the
   * animation and update directly. Backward traversal is checked before `isTab`.
   */
  backTransition?: boolean
}

/**
 * Pure helper mapping numeric history indices (or route depths) to directional
 * CSS View Transition types, returning `false` when no transition should run.
 * Missing/invalid/equal indices and backward traversals skip the animation by
 * default; `backTransition: true` opts a backward traversal into `popType`.
 * `isTab` only applies to valid forward changes (Back never becomes a tab
 * transition). Forward index increases are push-like because the callback
 * cannot distinguish a new push from forward history traversal.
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
    backTransition = false,
  } = options

  if (fromIndex === undefined || toIndex === undefined) return false
  if (!Number.isFinite(fromIndex) || !Number.isFinite(toIndex) || fromIndex < 0 || toIndex < 0) return false
  if (fromIndex === toIndex) return false
  if (toIndex < fromIndex) return backTransition ? [popType] : false
  if (isTab) return [tabType]
  return [pushType]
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
