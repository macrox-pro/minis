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
