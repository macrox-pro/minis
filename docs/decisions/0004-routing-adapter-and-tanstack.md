# ADR 0004: Router-agnostic navigation with a TanStack Router adapter

Status: accepted

Context: `@macrox-pro/minis` targets mobile Mini Apps (host back button, directional
push/pop, constrained webview history) and desktop/PWA apps (URLs, deep links, nested
layouts). Host back is the headless `useBackButton` from `@unibridge/react`
([unibridge ADR 0007](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0007-host-chrome-and-fallback-providers.md)),
not a Minis chrome widget. Locking UI to one router would limit the SDK.

Decision:

- Core primitives and UI components stay router-agnostic.
- `@macrox-pro/minis` exposes `NavigationAdapter` and `<MinisBackButtonBridge>`, wired to
  `@unibridge/react`'s LIFO `useBackButton`.
- `@tanstack/react-router` is the first-party optional adapter at
  `@macrox-pro/minis/router-tanstack` (optional peer dependency): `createMinisViewTransition()`,
  `createMinisHistory()`, and `<TanStackBackButtonBridge />`.

Alternatives rejected: importing a router from primitives or from `components/ui`.

Consequences: Direction-aware View Transitions run on forward navigation and on
Back/`popstate`. An app on React Router or a custom history implements `NavigationAdapter`
and does not install `@tanstack/react-router`.

## Update (2026-12-29)

Desktop route animations are removed; mobile keeps directional View Transitions
and Back/Back-swipe traversal stops replaying motion.

- Runtime gate: `createMinisViewTransition` checks
  `window.matchMedia('(min-width: 48rem)')` and
  `window.matchMedia('(prefers-reduced-motion: reduce)')` on every navigation.
  On desktop (`min-width: 48rem`), reduced motion, or when `window` or
  `matchMedia` is unavailable, the `types` callback returns `false` before
  computing types, so TanStack Router does not call `startViewTransition` at
  all. No route transition runs on desktop.
- Backward traversal: `resolveViewTransitionTypes(fromIndex, toIndex, options)`
  returns `false` when both finite indices are valid and `toIndex < fromIndex`,
  before any `isTab` evaluation. Back, host Back, edge-swipe and
  `history.go(-n)` therefore skip the View Transition by default. The explicit
  `backTransition?: boolean` opt-in (default `false`) returns `[popType]` for a
  backward traversal; `isTabNavigation` is not called for backward traversals.
- Initial/missing/negative/non-finite indices, equal indices (replace, same
  page) and `pathChanged: false` (hash-only or unchanged path) return `false`.
  `isTab` only applies to valid forward index changes. Forward index increases
  (`toIndex > fromIndex`) remain push-like and are documented as
  indistinguishable from fresh pushes in the callback (forward history
  traversal is out of scope for a distinct animation; a future opt-in would
  need history-action tracking).
- CSS: `transitions.css` keeps the `minis-push`, `minis-pop` and `minis-tab`
  keyframes for narrow viewports only (`max-width: 47.999rem` and
  `prefers-reduced-motion: no-preference`) and adds desktop safety rules
  (`min-width: 48rem`) that force `animation: none !important` on
  view-transition group/old/new/image-pair pseudo elements for raw or custom
  callers. The reduced-motion kill rule covers the same pseudo elements.
- No navigation library, gesture recognizer or swipe physics is added;
  TanStack Router and the LIFO host Back bridge remain unchanged. Overlay host
  Back precedence is unchanged: overlays close first and the router bridge
  pops after them.
- Verification note: real iOS Safari edge-swipe feel cannot be exercised in
  desktop browser or jsdom tests; that device check stays unverified unless run
  on a real device. Synthetic history traversals, `popstate`-style location
  changes and the Playground browser check cover the transition skip logic.

## Update (2026-12-31): Playground-only Back transition policy

The Playground adds an application-local exception to the shared default that
backward traversal skips View Transitions. It does not change the adapter API or
shared runtime. The Playground enables transitions only when
`document.startViewTransition` is callable and
`CSS.supports("selector(:active-view-transition-type(a))")` is true. This
capability check avoids TanStack's untyped View Transition fallback in browsers
that expose `startViewTransition` without typed transitions, including Safari
18.0 and 18.1. If either capability is missing, the Playground skips app
transitions.

Only an explicit in-app Back button may request a reverse animation. The app
uses its router-scoped history subscription to admit `router.history.go(-1)`
only for a one-time request from the current entry to its exact preceding
entry, matched by distinct entry keys and finite indices. The request is guarded
against duplicate dispatch and cleared by the next history notification; the
transition resolver uses the pop type only for that matching request and uses
the default resolver otherwise. It never calls `window.history.go(-1)`. Native
or browser Back/swipe traversal has no app-origin ticket and skips the View
Transition; canceled native swipes do nothing. Host/system Back remains direct
through the existing adapter and overlay-first LIFO behavior. Forward navigation
keeps the shared push behavior.

The Playground enables TanStack `scrollRestoration: true`. On a committed path
change it resets stale mobile menu state so a route does not reopen a menu. If
a route match is pending when transition types are resolved, it consumes any
Back request and returns `false` synchronously; it does not wait for loading or
use timers. Existing pending UI remains visible. This policy adds no shared API,
dependency, gesture recognizer or history stack. Physical iOS Safari and host
WebView behavior still requires owner verification after release.
