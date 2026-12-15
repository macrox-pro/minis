# ADR 0004: Router-Agnostic Navigation Core with First-Party TanStack Router Adapter

Status: accepted

## Context

`@macrox-pro/minis` targets both mobile Mini Apps (back button integration with `@unibridge/react`, directional push/pop transitions, constrained webview histories) and desktop/PWA apps (first-class URLs, deep links, nested layouts). Hard-locking UI components to a single router would limit SDK adoption.

## Decision

1. Keep core primitives and future UI components completely router-agnostic.
2. Expose a small `NavigationAdapter` contract and `<MinisBackButtonBridge>` in `@macrox-pro/minis` wired to `@unibridge/react`'s LIFO `useBackButton`.
3. Ship **`@tanstack/react-router`** as the first-party optional adapter at `@macrox-pro/minis/router-tanstack` (optional `peerDependency`), providing `createMinisViewTransition()`, `createMinisHistory()`, and `<TanStackBackButtonBridge />`.

## Consequences

- End-to-end TypeScript safety, pluggable `browser`/`hash`/`memory` history, and direction-aware View Transitions that animate on both forward navigation and Back/`popstate`.
- Consumers using React Router or custom routers can implement `NavigationAdapter` directly without pulling `@tanstack/react-router`.
