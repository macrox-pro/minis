# ADR 0006: Headless host controls and token precedence

Status: accepted

Context: [Unibridge ADR 0007](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0007-host-chrome-and-fallback-providers.md)
keeps host chrome headless. `@unibridge/core` exposes `createControls`. `@unibridge/react`
binds them with `useBackButton`, `useMainButton`, `useSecondaryButton`, `useDialog`, and
`<ControlSlot>`. When the host has a native driver, fallback rendering is suppressed.
When it does not, the application supplies the fallback through `<ControlSlot>`.
Unibridge ships no buttons, dialogs, or CSS theme. Its safe-area precedence is developer
override, then live host insets, then CSS `env(safe-area-inset-*)`.

Decision:

- Minis does not reimplement host chrome controllers or native button drivers.
- `<MinisBackButtonBridge>` calls `useBackButton`
  ([ADR 0004](0004-routing-adapter-and-tanstack.md)). Other host controls stay on
  `@unibridge/react` hooks and `<ControlSlot>`.
- `MinisProvider` enables unibridge CSS variables (`safeArea.cssVars`, `theme.cssVars`)
  when it mounts `<UnibridgeProvider>`, and forwards a caller-supplied `unibridge` config.
- Color tokens in `src/styles/tokens.css` resolve in this order: `--minis-override-*`
  (provider `theme` / `accent`), then `--ub-theme-*`, then `--minis-default-*`.
- Safe-area spacing resolves `--ub-safe-*`, then `env(safe-area-inset-*, 0px)`, and is
  exposed as `pt-safe-top`, `pr-safe-right`, `pb-safe-bottom`, and `pl-safe-left`.
- A DOM fallback for a host control is a future UI component. It is not added here.
  `packages/minis/src/components/ui/` stays empty until an approved component spec.
  Until then, an application passes its own fallback to `<ControlSlot>`.

Alternatives rejected: a Minis button or dialog catalog that duplicates `<ControlSlot>`;
a second safe-area runtime beside `--ub-safe-*`.

Consequences: Screens share unibridge ownership rules for back, main, and dialog
controls. Theme and inset utilities follow the host palette and insets. Visual fallbacks
wait for an explicit component task.

## Update (2026-12-16)

`--minis-accent-foreground`, `--minis-destructive-foreground`, and `--minis-ring` sit
outside the 15 host palette slots. They resolve `--minis-override-*` then Minis defaults
(ring falls back to `--minis-accent`). They do not read a middle `--ub-theme-*` layer.
A forced `colorScheme` selects light/dark defaults only; it does not clear host
`--ub-theme-*` variables.

## Update (2026-12-19)

Radius (`--minis-radius-control`, `--minis-radius-surface`) and size (`--minis-size-<family>-<step>`)
tokens resolve `--minis-override-*` then `--minis-default-*`. The host palette carries no radius
or size, so there is no `--ub-theme-*` tier. Defaults are declared once on `:root` and do not change
with the color scheme. `MinisProvider` writes no radius or size override.

Typography tokens (`--minis-font-size-<role>`, `--minis-line-height-<role>`, `--minis-font-weight-<step>`)
follow the same two tiers: `--minis-override-*` then `--minis-default-*`. Telegram `ThemeParams` carries no
type sizes, so there is no `--ub-theme-*` tier. `MinisProvider` writes no typography override.

Button state tokens (`--minis-padding-control-<step>`, `--minis-gap-control-<step>`,
`--minis-hover-fill-mix`, `--minis-hover-secondary-mix`, `--minis-pressed-brightness`,
`--minis-opacity-disabled`) follow the same two tiers: `--minis-override-*` then
`--minis-default-*`. The host palette carries no control padding, gap, hover mix, pressed
brightness, or disabled opacity, so there is no `--ub-theme-*` tier. Pressed brightness
defaults are scheme-specific (`0.92` light, `1.08` dark). `MinisProvider` writes no
Button-state override.

## Update (2026-12-28): fallback back control presentation

`NavBar` is the DOM fallback UI component anticipated above for `backButton`. It renders
the fallback presentation through the existing `@unibridge/react` `ControlSlot`/`useControl`
snapshot and its `state.press`. It never acquires `useBackButton` and owns no back handler;
router bridges and overlays keep the LIFO stack. The default `auto` policy renders the in-app
control only in `fallback` mode while the control is active, so a native host control is never
duplicated by default. `never` and `always` are explicit caller overrides. Safe-area padding
continues to use `--ub-safe-*` and the existing safe utilities; no second safe-area runtime
and no new runtime dependency are added. Any future automatic host-shell/fullscreen detection
belongs in unibridge, not in Minis.

## Update (2026-12-29): optional host integration and shared back binder

The unibridge-aware `MinisProvider` now lives in `@macrox-pro/minis/unibridge`
([ADR 0015](0015-optional-unibridge-integration.md)); the root `MinisProvider` is pure
theme/scheme/portal. `useHostBackButton`, `MinisBackButtonBridge`, and
`TanStackBackButtonBridge` consume an optional pure back-binder context that defaults to a
no-op in the standalone root; the `/unibridge` provider supplies the guarded
`useBackButton` binder. Overlays acquire and release the host LIFO back button through
that binder, so standalone overlays are no-ops while integrated overlays and router
bridges keep LIFO ordering. The 2026-12-28 `NavBar` fallback back-control presentation
and `auto`/`never`/`always` policy are removed: `NavBar` has no host back state, policy,
or unibridge import, and apps compose fallback controls in its `leading` slot with
`ControlSlot` and the existing `IconButton`.
