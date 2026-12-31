# ADR 0020: Selection indicator motion

Status: accepted (2026-12-29)

## Context

`Tabs`, `Tabbar` and `SegmentedControl` moved selection by repainting the
selected item instantly. The owner asked for one shared selection motion
contract matching the existing `CalendarStrip` `animation` prop shape, with
sliding indicators that respect RTL, reduced motion, first-mount rendering and
SSR, without changing the components' ARIA, keyboard, ref or value contracts.

## Decision

### Shared animation prop and defaults

`Tabs`, `Tabbar` and `SegmentedControl` accept
`animation?: boolean | { duration?: number; easing?: string }`:

- omitted or `true` uses `{ duration: 220, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }`;
- `false` is instant;
- `{ duration, easing }` overrides: `duration` must be finite and `>= 0`
  (`0` is instant; negative/non-finite falls back to 220ms), and `easing` must
  be a CSS keyword (`linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`) or
  a valid `cubic-bezier(x1, y1, x2, y2)` with `x1`/`x2` in `[0, 1]`; invalid
  easing falls back to the default curve.

The pure `resolveMotionConfig(animation, defaults)` helper in
`src/lib/motion-config.ts` owns this validation. Easing parsing/evaluation was
extracted from `scroll-animation.ts` into `src/lib/easing.ts`; `scroll-animation`
reuses it and `resolveStripAnimation` delegates to `resolveMotionConfig` with
its unchanged `{ duration: 360, easing: 'ease-in-out' }` defaults, so
`CalendarStrip` behavior is unchanged (invalid easing strings also resolve to
`ease-in-out` directly now instead of only at animation start).

### Shared measurement hook

`src/hooks/use-selection-indicator.ts` owns all geometry and observers:

- A layout effect measures the selected item (or a `targetSelector` inside it)
  relative to the container in **scroll-content coordinates**:
  - LTR anchors the indicator with `inset-inline-start: 0` (`start-0`, the left
    edge) and translates it right by
    `target.left - container.left + container.scrollLeft`.
  - RTL keeps the logical `start-0` anchor (the right edge) and translates it
    left by `-(container.right - target.right - container.scrollLeft)`.
  - The vertical offset includes `scrollTop`.
    Because the indicator is a child of the scroll container and the measured
    offset includes scroll, scrolling the container never detaches the
    indicator.
- It observes the container and **all rendered item elements** with
  `ResizeObserver` plus a `window` resize listener, so variable-width labels,
  font/layout changes, reorder and shrink remeasure. Observers/listeners are
  disconnected on unmount.
- The first render and SSR render the indicator hidden with
  `data-ready="false"` and a `0ms` duration; a `requestAnimationFrame` after
  mount sets `data-ready="true"` so the first paint never transitions. No
  window access happens during render, and the pending frame is cancelled on
  unmount.
- The hook returns inline `transform`/`width`/`height`/`visibility` and the
  CSS custom properties `--minis-indicator-duration` and
  `--minis-indicator-easing`.

`styles/motion.css` adds `.minis-motion-indicator[data-ready='true']` with
`transition-property: transform, width, height` driven by those variables. The
existing `prefers-reduced-motion: reduce` kill list includes
`.minis-motion-indicator`, so reduced motion jumps instantly regardless of the
`animation` prop.

Pure direction/geometry helpers live in `src/lib/selection-geometry.ts`:
`resolveSelectionDirection` prefers the closest explicit `dir` attribute and
falls back to computed style, and `revealScrollDelta` computes the physical
`scrollLeft` adjustment that reveals a focused tab in LTR and RTL.

### Component indicators

- **Tabs**: `span[data-slot=tabs-indicator][aria-hidden=true]` is the last child
  of the scrollable `tabs-list` content (so it scrolls with the tabs), styled
  as a 2px primary underline positioned under the selected tab using the
  shared geometry. The selected tab no longer paints its own bottom border
  color (the transparent 2px border stays for height). The tablist focus
  handler uses `revealScrollDelta` + `resolveSelectionDirection` instead of raw
  LTR left/right math. The panel swap stays immediate.
- **Tabbar**: `span[data-slot=tabbar-indicator][aria-hidden=true]` is the first
  child of the relative `nav` (behind the items), a rounded secondary pill
  measured behind the selected item's `[data-slot=tabbar-icon]` (falling back
  to the item when labels-only). Items keep `aria-current`, keyboard and badge
  behavior.
- **SegmentedControl**: `span[data-slot=segmented-control-indicator][aria-hidden=true]`
  is the first child of the relative/isolated radiogroup, a `bg-background`
  rounded-control pill behind the selected segment label. Segment labels are
  relative `z-10`; the selected label no longer paints its own
  `bg-background` fill and keeps `text-foreground`. Radios, names, keyboard,
  `Controller` wiring and refs are unchanged.

All indicators are decorative `aria-hidden` `pointer-events-none` spans with
no focusable content. Existing ARIA, roving tab stops, keyboard behavior,
disabled handling and refs stay intact. No new exports, tokens, motion
provider or animation dependency are added.

## Out of scope

Global motion provider/context; new CSS token category; animating panel height
or content; swipe gestures between tabs; changing default selection or
keyboard behavior; Tabbar icon bounce or haptics.

## Consequences

- All three navigation selectors share one motion contract and one
  measurement/observer implementation, so geometry updates cannot drift.
- Selection changes animate the indicator by default; callers can opt out with
  `animation={false}` or configure timing, and reduced motion stays instant.
- Geometry, resize observation and cleanup are tested once at the hook/helper
  layer; component tests cover indicator markup, binding, RTL placement and
  focus scroll.

## Update (2026-12-31): Tabbar press feedback

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

`Tabbar` adds `pressAnimation?: 'none' | 'scale-down' | 'scale-up'`, defaulting
to `none` so existing feedback stays stable. The enabled item's inner content
scales to 0.94 or 1.06 during native `:active` for 120 ms with ease-out. The
button hit target and shared selection indicator geometry do not scale. Press
feedback is independent of the existing `animation` selection indicator prop.
Reduced motion suppresses the transform and transition while preserving focus,
selection and existing brightness feedback.

Alternatives rejected: brightness alone has no selectable press variants; a
JavaScript animation state or Web Animations choreography needs cancellation
and keyboard/pointer coordination without improving the short press cue. CSS
`:active` keeps input and cancellation behavior native and adds no timer or
motion provider. Check press, release, cancellation, keyboard, simultaneous
indicator motion and reduced motion in a browser. Evidence: the indicator uses
its own measured geometry in ADR 0020; Material and Apple navigation guidance
supports subtle selection and press feedback, while
[`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
must suppress transforms.
