# ADR 0013: NavBar component family

Status: accepted

Context: Mini Apps alternate between hosts with native header/back controls (Telegram, MAX)
and hosts without them (VK/OK, standalone/browser PWA), and Telegram full-screen can hide the
host shell. The catalog reserves host Header/Back for the host shell and ADR 0006 anticipates a
future DOM fallback for host controls. Apps need one width-adaptive in-app bar that renders
the fallback back control without duplicating native controls.

Decision:

- Layout owns `NavBar` as one compound top bar composing `FixedBar` in JSX, with `leading`,
  `title`, and `actions` slots and public recipe `navBarVariants`; public exports are `NavBar`,
  `navBarVariants`, `NavBarProps`, `NavBarBackPolicy`. No preset back component is added.
- Width is the only layout input: CSS `md` (48rem) media queries, one DOM, one alignment, no
  platform detection and no new JS breakpoint hook. Host capability never changes visual layout,
  only whether the in-app fallback back control is present.
- Back policy is `back?: 'auto' | 'never' | 'always'` (default `auto`). NavBar never acquires
  the back control; it renders `state.press` from the unibridge snapshot, `auto` renders only in
  `fallback` mode while active, and `never`/`always` are explicit overrides. Duplicate prevention
  relies on `ControlSlot` mode gating and the mounted-slot suppression of provider fallbacks.
- Fullscreen/host-shell state is not exposed by `@unibridge/core@0.3.0`; v1 uses the caller
  override, and automatic detection is a named future unibridge capability (ADR 0005), not a
  Minis feature.

Alternatives rejected: copying VKUI PanelHeader presets (`NavBarBack`) or shell components;
reading platform SDK globals in Minis; adding `useBackButton` acquisition inside NavBar; a
second safe-area runtime; a separate header design token set.

Consequences: catalog Layout scope and ADR 0006 gain the fallback carve-out; root exports,
`docs/llms.txt`, Storybook Layout group, and tests grow with the component. No new runtime
dependency. `FixedBar` defaults remain owned by the open FixedBar spec.

## Update (2026-12-29): slots only, fallback ownership removed

The owner approved removing Minis-owned fallback back behavior (Q-M1). `NavBar` keeps
`leading`, `title`, and `actions` as caller-owned slots and exposes only `NavBar`,
`navBarVariants`, and `NavBarProps`; `back`, `backLabel`, and `NavBarBackPolicy` are
removed. The source has no `ControlSlot`/`useControl`/`useBackButton`/`useHostBackButton`
acquisition, mode policy, or unibridge import. Apps compose any fallback back control in
`leading`, for example `@unibridge/react` `ControlSlot` with the existing Minis
`IconButton` and a Tabler icon; in native mode `ControlSlot` renders null, avoiding
duplicates. Fullscreen/host-shell state stays app-level through unibridge 0.4.2's
read-only `useFullscreen()` signal or native commands (ADR 0005, ADR 0015); NavBar
consumes neither. The historical 2026-12-28 policy contract above is superseded and kept
for context; Storybook and tests now show the caller-owned composition.
