# ADR 0021: Switch state icons

Status: accepted (2026-12-29)

## Context

Callers want to show a state-specific icon inside the Switch's moving thumb
(the circle that slides between the track ends) while keeping the kit's native
checkbox/role-switch form contract, accessible name, keyboard and motion
behavior. Icons must not add interactive descendants or shift the thumb
geometry.

## Decision

- `Switch` gains two optional props: `checkedIcon?: ReactNode` and
  `uncheckedIcon?: ReactNode`. No other public export changes; `Switch`,
  `switchVariants` and `SwitchProps` stay the public surface.
- Icons render inside `span[data-slot=switch-thumb]`, which becomes a centered
  CSS grid (`grid place-items-center overflow-hidden`) so both icon wrappers
  share one cell and the thumb remains one sliding circle. `checkedIcon` renders
  under `[data-state="checked"]` and is active while checked; `uncheckedIcon`
  renders under `[data-state="unchecked"]` and is active while unchecked. If
  only one prop is provided, only its wrapper mounts and it is active only in
  its matching state.
- Each icon wrapper is `span[data-slot=switch-icon]` with
  `data-state="checked" | "unchecked"`, `data-active="true" | "false"`,
  `aria-hidden="true"`, `inert`, and `pointer-events-none`. The wrappers are
  purely decorative and cannot receive focus, pointer input or accessible-name
  contribution even if a caller passes interactive-like content: `inert`
  removes descendants from focus and the accessibility tree, `aria-hidden`
  hides the wrapper and `pointer-events-none` keeps clicks on the label/control.
  Callers must still pass decorative icons.
- Sizing is driven by the existing switch size: the thumb applies
  `[&_svg]:size-icon-<size>` for `sm`/`md`/`lg`. Colors use existing tokens:
  the checked wrapper is `text-primary`, the unchecked wrapper is
  `text-muted-foreground`. No new tokens or icon library are introduced.
- State is not conveyed by color alone: the thumb position changes with
  `data-state`, and the active icon shape swaps between checked and unchecked.
- Motion lives in `styles/motion.css`: `.minis-motion-switch-icon` transitions
  opacity and scale (`scale(0.75)` to `scale(1)`) over `180ms ease-out`, and
  `.minis-motion-switch-icon[data-active='true']` shows the active wrapper.
  The existing `@media (prefers-reduced-motion: reduce)` kill list disables both
  the thumb transform and the icon transitions.
- Forced colors: `styles/accessibility.css` draws the thumb as a `Canvas` fill
  with a `ButtonText` border and colors the icon `CanvasText`, so icons stay
  visible on the system-forced thumb surface next to the existing track border.
- The native `<input type="checkbox" role="switch">` keeps `id`, `ref`, `name`,
  `disabled`, `aria-*`, `onChange`, `onCheckedChange`, form submission and the
  accessible name from `children`/`aria-label`; icon wrappers are outside the
  input and inside the already `aria-hidden` track control.

## Consequences

- Callers can show check/close or sun/moon state icons without changing the
  Switch API shape, motion timing or form wiring.
- Existing Switch tests, stories and recipes stay valid; the thumb recipe adds
  grid centering, overflow clipping and size-aware SVG sizing.
- The icon wrappers add two spans per provided icon inside the thumb and no
  focusable elements; reduced motion and forced colors have explicit rules.
