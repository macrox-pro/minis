# ADR 0015: Standalone UI root and optional unibridge integration

Status: accepted

Context: Minis targets Mini Apps on `@unibridge/react` 0.4.2, but the UI kit is also useful
in plain React/PWA apps that do not install `@unibridge/*`. Keeping bridge/provider
imports in the root coupled every consumer to the bridge, including components, portals,
overlays, date inputs, and router helpers that never need a host. `@unibridge/core` and
`@unibridge/react` 0.4.2 add size-only `viewport` and read-only scoped `fullscreen`
signals; host controls and platform adapters stay in unibridge
([ADR 0005](0005-bridge-capabilities-stay-in-unibridge.md),
[ADR 0006](0006-headless-host-controls.md)).

Decision:

- `@macrox-pro/minis` root source, built JS, and root type declarations contain no
  runtime or type imports of `@unibridge/*`. The package is usable without
  `@unibridge/*` installed; both packages are optional `peerDependencies` and Minis
  adds no platform detection.
- Root `MinisProvider` is a pure theme/scheme/portal provider: `colorScheme`
  (`auto` via `prefers-color-scheme`), `accent`/`theme` overrides, `syncDocumentTheme`,
  and `className`. It does not accept `unibridge` and never mounts `UnibridgeProvider`.
- UI components, portals, overlays, date inputs, navigation helpers, and router bridges
  render without `UnibridgeProvider`/`ControlsContext` and without resolving
  `@unibridge/*`. Host Back acquisition goes through a pure optional binder context that
  defaults to a no-op. Overlays and `MinisBackButtonBridge` share that binder.
- `@macrox-pro/minis/unibridge` is the optional integration entry. It exports the
  unibridge-aware `MinisProvider` with the same existing props including `unibridge`:
  it auto-mounts `UnibridgeProvider` when no ancestor bridge exists, nests under an
  existing `UnibridgeProvider`, enables safe-area/theme CSS variable defaults, mirrors
  host scheme/colors, forwards `viewport`/`fallbacks`/`controls`, and supplies the real
  guarded `useBackButton` binder. It also exports `fromUnibridgeThemeColors`.
- Host capabilities (`haptics`, `closingConfirmation`, `viewport`, `fullscreen`) and
  fallback host controls remain app-level `@unibridge/react` usage; Minis exposes no
  wrappers and no fallback control state/policy.

Alternatives rejected: requiring `@unibridge/*` for every Minis consumer; keeping a
compatibility `unibridge` prop on the root `MinisProvider`; duplicating bridge/platform
detection in Minis; bundling `@unibridge/*` into the root build.

Consequences: standalone consumers install only `@macrox-pro/minis` and import the pure
`MinisProvider` from the root. Integrated apps install `@unibridge/core`/`@unibridge/react`
0.4.2+ and import `MinisProvider` and `fromUnibridgeThemeColors` from
`@macrox-pro/minis/unibridge`. Root `fromUnibridgeThemeColors` and the root `unibridge`
prop are removed. Host Back is a no-op without the integration and remains LIFO with it.

## Update (2026-12-31): Unibridge 0.4.4 baseline

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

All eight workspace ranges for `@unibridge/core` and `@unibridge/react` move
from `^0.4.2` to `^0.4.4`: root development dependencies, Minis optional peer
dependencies, Storybook dependencies and Playground dependencies. The two Minis
peer metadata entries remain optional, and the root package remains usable
without either package. The current supported integration minimum is 0.4.4.

The published 0.4.4 package metadata requires `@unibridge/core` `^0.4.4` from
the React package. Registry tarball comparison also shows declaration changes
for fullscreen operations and timeout arguments; these are compatibility
surfaces to check against the installed declarations and existing host/browser
fallback tests. The upstream release page does not provide complete 0.4.2 to
0.4.4 notes, so this decision does not claim that the update is behavior-free.

Alternatives rejected: leaving the workspace on 0.4.2 would retain an older
integration minimum and fail the requested alignment; updating only the two
applications would leave the package's published optional peers inconsistent;
making the peers required would break standalone Minis use. The chosen update
keeps the optional boundary and makes the peer ranges agree across all
workspaces. Regenerate the lockfile with the 24-hour Yarn age gate enabled,
inspect resolved versions and unrelated changes, then verify declarations,
provider nesting, theme and viewport variables, Back LIFO, browser fallback,
fullscreen and timeout behavior before claiming compatibility.

Evidence: registry metadata records both 0.4.4 publications on 2026-12-29;
versioned registry tarballs and declarations were compared for 0.4.2 and 0.4.4.
The release page is at
[Unibridge releases](https://github.com/macrox-pro/unibridge/releases), and
authoritative metadata is available from the
[`@unibridge/core` registry](https://registry.npmjs.org/@unibridge%2fcore) and
[`@unibridge/react` registry](https://registry.npmjs.org/@unibridge%2freact).
