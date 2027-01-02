# ADR 0045: Shared motion defaults and portal exit lifecycle

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

Minis has fixed CSS motion durations, intentional JavaScript fallback timers and overlay presence cleanup that can outlive or undercut the rendered animation. A provider’s React children and a trigger wrapper are not CSS ancestors of their portaled content. One hard-coded timer cannot reliably finish a card or dialog whose duration changes, whose animation is cancelled, or whose DOM is removed.

## Decision

Keep one internal JavaScript default module at src/lib/timing.ts and one shared CSS declaration block at styles/timing.css, imported once from styles/minis.css before transitions.css and motion.css. Keep language defaults in one source for JS behavior and CSS defaults in one source for presentation. Do not parse CSS durations in JavaScript. Do not add a global mutable JS settings singleton.

Use an explicit motion object with finite nonnegative millisecond values. Invalid or omitted fields use the shared default; zero disables the motion. Portal surface owners forward caller settings through React to every descendant surface. CSS variables may also be set on :root, the actual portal target, or the portaled outer element. A caller’s CSS on a trigger/provider wrapper does not cross createPortal. Preserve caller style and refs without exposing or overwriting Floating UI’s positioning transform.

Tooltip, Popover, Dropdown, Modal, Sheet, ActionSheet and the public FieldPopup owners Select, MultiSelect, TimeInput, DateInput, DatePicker, ColorPicker and TableHead accept motion with enter and exit fields. Forward it to every descendant surface, both responsive FieldPopup branches and all submenu portals. Snackbar, SnackbarProvider and SnackbarOptions also accept restack. On a provider add, snapshot valid motion fields with precedence: add, nearest explicit provider, actual portal CSS default. Standalone surfaces use only their own override. A nested provider starts its own settings even if it shares a target. Do not spread motion props to native DOM.

Apply variables to the actual portaled outer node:

| Family            | Variables and targets                                                                                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Floating surfaces | Set float in/out duration variables on the positioning div; animated content inherits them. Bind each nested submenu separately. Preserve the Floating UI transform and refs.                                                |
| Dialog surfaces   | Set backdrop and matching dialog or sheet in/out variables on FloatingOverlay. The direct panel inherits its pair. Keep both layers in the same closed state and preserve caller styles.                                     |
| Snackbar          | Set snackbar in/out/restack variables on the outer instance. The painted card inherits enter/exit; the stack uses restack. A valid typed motion value wins over a matching custom property; otherwise preserve caller style. |

CSS reduced-motion rules disable animations/transitions even when inline duration variables are supplied. Infinite loops also stop for reduced motion. Support CSS animation:none. Do not add inline animation shorthands.

### Exit completion

After open becomes false and closed styles commit, a layout effect captures the current generation and exactly the owned animation nodes. Call getAnimations() without subtree. Retain only finite, positive-duration animations whose effect target is that exact node and whose CSS name is the expected exit for that node. Exclude pseudo-elements, descendants, unrelated transitions and infinite animations. Cancel and settle paused owned exits rather than hanging.

Await captured finished promises with Promise.allSettled, so cancellation settles. On resolution, release only if the same generation remains mounted and closed and still owns the same nodes. If an owned exit was interrupted and replaced by another finite expected exit, recheck and await only that replacement. Opening, unmount and portal-target change invalidate old generations; stale callbacks do nothing. Zero duration, missing node/API, reduced motion or no matching owned animation completes immediately after commit with no artificial frame or timeout. If reduced motion changes during exit, CSS cancellation settles and the barrier rechecks. Do not race animationend against Web Animations API promises.

| Family                                      | Exact completion refs                                                               | Await on close                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Snackbar                                    | cardRef → snackbar-card                                                             | Own minis-snackbar-out only; exclude stackRef and descendants.   |
| Tooltip, Popover, Dropdown, floating fields | contentRef → respective slot-content                                                | Own minis-float-out; exclude positioning ref and nested portals. |
| Modal                                       | backdropRef → modal-backdrop; surfaceRef → modal                                    | minis-fade-out and minis-dialog-out, both.                       |
| Sheet, ActionSheet, narrow fields           | backdropRef → sheet-backdrop/action-sheet-backdrop; surfaceRef → sheet/action-sheet | minis-fade-out and minis-sheet-out, both.                        |

### Shared CSS properties

The listed properties are caller-overridable on the document root, an actual DOM ancestor or the component/portal root. Portal motion props are the typed per-instance path described above.

| CSS property                        |                           Default |
| ----------------------------------- | --------------------------------: |
| --minis-backdrop-in-duration        |                             200ms |
| --minis-backdrop-out-duration       |                             160ms |
| --minis-dialog-in-duration          |                             200ms |
| --minis-dialog-out-duration         |                             160ms |
| --minis-sheet-in-duration           |                             220ms |
| --minis-sheet-out-duration          |                             180ms |
| --minis-float-in-duration           |                             160ms |
| --minis-float-out-duration          |                             120ms |
| --minis-snackbar-in-duration        |                             200ms |
| --minis-snackbar-out-duration       |                             160ms |
| --minis-snackbar-restack-duration   |                             200ms |
| --minis-checkbox-duration           |                             160ms |
| --minis-radio-duration              |                             180ms |
| --minis-accordion-duration          |                             200ms |
| --minis-progress-duration           |                             200ms |
| --minis-switch-duration             |                             180ms |
| --minis-switch-track-duration       |                             150ms |
| --minis-skeleton-duration           |                            2000ms |
| --minis-tabbar-press-duration       |                             120ms |
| --minis-route-slide-duration        |                             220ms |
| --minis-route-fade-duration         |                             150ms |
| --minis-spinner-spin-duration       |                            1000ms |
| --minis-spinner-state-duration      |                             200ms |
| --minis-button-sheen-duration       |                            2000ms |
| --minis-button-flow-duration        |                            3000ms |
| --minis-button-border-duration      |                            2500ms |
| --minis-button-effect-duration      | Existing caller-provided override |
| --minis-button-effect-fade-duration |                             150ms |
| --minis-button-glow-duration        |                             334ms |
| --minis-button-glow-enter-delay     |                               0ms |
| --minis-button-glow-exit-delay      |                               0ms |
| --minis-navigation-color-duration   |                             150ms |
| --minis-navigation-panel-duration   |                             200ms |
| --minis-indicator-duration          |            0ms readiness sentinel |

### Inventory and defaults

| Existing or accepted timing    | Decision and default                                                                                                                                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Snackbar auto-close            | Keep 4000ms as the shared standalone/provider default; 0 is persistent. Caller add duration overrides provider duration. Pause while hovered, focus-within or document-hidden; resume remaining visible time.               |
| Tooltip open/close delay       | Keep delay at 0 or caller-provided open/close values; it is interaction intent, not an animation completion wait.                                                                                                           |
| Typeahead reset                | Select, MultiSelect and TreeView expose typeaheadDelay default 500ms. Remove TreeView’s reset timer and use a shared timestamp-buffer rule, clearing on close/blur/unmount; 0 means single-key matching.                    |
| Dropdown typeahead             | Keep typeaheadDelay default 750ms to match installed @floating-ui/react 0.27.20. Forward through all levels and preserve Floating UI cleanup. Do not merge with the 500ms family.                                           |
| Wheel scroll-end fallback      | TimePicker and TimeInput expose scrollEndDelay default 150ms, forward to both wheels, and use it only when native scrollend is unsupported. Zero commits immediately; cancel stale work on disable, unmount or prop change. |
| CalendarStrip                  | Keep the caller-overridable animation default 360ms and easing.                                                                                                                                                             |
| Tabs, Tabbar, SegmentedControl | Keep caller-overridable indicator animation default 220ms.                                                                                                                                                                  |
| Shared CSS defaults            | Use the exact caller-overridable property names and values in the CSS property table above.                                                                                                                                 |
| Button effects                 | Centralize defaults: sheen 2000ms, flow 3000ms, border 2500ms, fade 150ms and glow 334ms. Keep existing ButtonEffect/gradient.glow caller overrides and zero enter/exit glow delays; do not overwrite inline inputs.        |
| Docs and Playground shell      | Touched shell navigation color/panel durations use shared configurable 150/200ms defaults. Keep width-based responsive motion gates.                                                                                        |
| Presence                       | Remove the fixed 200ms EXIT_MS timer. Owned visual surfaces use the completion barrier above.                                                                                                                               |
| Scheduling                     | Local midnight is a clock boundary. RAF alignment, focus recovery, indicator readiness and interpolation are frame scheduling, not intentional delay gates.                                                                 |

The remaining JS defaults for time-picker, typeahead, CalendarStrip and selection motion move to the shared JS module while preserving their public caller overrides. CSS defaults move to the shared CSS module. Replace fixed duration utilities with literal var-backed utilities. Keep Button effect fallback variables behind existing props. Preserve exact CSS variable names approved in the T2 contract.

## Alternatives rejected

- One prop per duration on every component: duplicates many settings and does not reach route-level CSS or every portal descendant.
- A mutable global JS timing config: leaks between SSR requests and independent roots and makes test isolation unreliable.
- CSS variables alone: they can style presentation but cannot define JavaScript auto-close, typeahead or scroll fallback behavior.
- Put variables on an ordinary React wrapper: portal content is not its CSS descendant.
- Guess exit with a constant timeout or a separate animationend race: misses cancellation, replacements, mixed backdrop/panel speeds, reduced motion and exact card ownership.

The criteria are caller override, shared defaults, portal isolation, SSR/test isolation, native lifecycle completion and no duplicated non-overridable delay.

## Migration and breaking changes

The shared behavior adds motion fields to the listed portal surface owners and Snackbar APIs. Existing unrelated indicator animation props remain. A CSS override must target :root, the actual portal target or the portaled outer node. The fixed presence delay disappears; callers no longer observe a guessed wait after a surface’s own exit. Existing per-component auto-close, selection and smooth-scroll overrides remain supported.

## Consequences and verification

Custom motion values can vary per portal and per Snackbar add without corrupting Floating UI placement. Each exiting owner is retained through its own full painted exit and released immediately when no owned finite animation exists. Verify CSS variable propagation on real portal nodes, per-add/provider precedence, nested providers, sibling exits, different backdrop/panel durations in both orders, cancel/reopen, target changes, reduced motion, 0ms and durations beyond former defaults. Change one exit setting during close and prove there is neither premature release nor indefinite retention. Rescan production and touched app paths for timers and fixed durations. No test should sleep for a guessed animation duration.

## References

- [MDN Element.getAnimations](https://developer.mozilla.org/en-US/docs/Web/API/Element/getAnimations), accessed 2027-01-02.
- Installed [Floating UI useFloating](https://floating-ui.com/docs/usefloating), [useHover](https://floating-ui.com/docs/usehover) and [FloatingTree](https://floating-ui.com/docs/floatingtree).
- [ADR 0020](0020-selection-motion.md) keeps caller-controlled selection indicator behavior; [ADR 0043](0043-snackbar-provider.md) defines Snackbar command and queue ownership.
