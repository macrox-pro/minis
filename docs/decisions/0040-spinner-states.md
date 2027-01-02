# ADR 0040: Spinner children and animated terminal states

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

ADR 0031 added caller-owned loading, success and error states, center content, built-in completion glyphs and a stateIcon override. The approved refinement keeps those semantic states but removes both glyph APIs and gives children one stable content slot that does not replace the activity ring. The visual transition must not depend on JavaScript timers or violate reduced-motion preferences.

## Decision

Keep Spinner, SpinnerProps and the existing public export name. Remove center and stateIcon, the private Check/Close rendering path and its icon imports. State remains loading by default, with success and error as caller-controlled terminal states. Children are the only centered content slot and stay mounted, stationary and decorative through every state; they never replace or hide the ring. Keep the root span/ref and sm/md/lg square dimensions. Do not add an action or disabled behavior.

Use one SVG ring with a 24-unit viewBox, radius 10 and stroke width 2. Scale its viewport to the Spinner control box at each size. Loading draws the existing accent-colored quarter arc over a low-opacity track. Success and error draw a complete ring in semantic success and destructive colors, which take precedence over an explicit loading color. No built-in check or close glyph is rendered. Caller content can provide a distinctive cue; examples must also show visible outcome text so color is not the only signal.

Keep role=status, aria-live=polite and aria-atomic=true. The generated accessible name is Loading, Success or Error. Caller aria-labelledby takes precedence over aria-label, then the generated state label. Children do not change the generated name. Button loading may keep Spinner aria-hidden as it does today. Keep the same semantic label for rapid state reversals.

Animate only the decorative ring layer on state changes: opacity and scale from 0/.9 to 1, and a terminal circle path draw from dash offset 1 to 0. The loading quarter arc rotates independently, so stationary children do not move. CSS supplies the state transition and loading rotation durations from the shared timing defaults in ADR 0045. Reduced motion renders a completed static ring and stops rotation; do not create timers, phase state or a JavaScript animation gate. Server and client initial markup remain deterministic.

## Alternatives rejected

- Keep center and use children as a replacement ring: preserves the conflicting two-slot API and leaves caller state icons separate from stable content.
- Keep built-in check/cross glyphs: retains private glyph dependencies and uses shape changes rather than a consistent terminal circle.
- Use a filled disc: arbitrary caller children may need foreground inversion in light/dark/high-contrast schemes.
- Use a small dot: does not preserve the ring’s centered content area or state geometry.
- Use loading-only Spinner and move completion to a toast: feedback is separated from the operation and changes focus/placement semantics.
- Animate through a timer or JS phase: introduces a second state machine and can become stale after rapid reversal. CSS state selectors keep the caller authoritative.

The criteria are one persistent content slot, state semantics that are announced, stable geometry, color contrast, caller-owned transitions, deterministic SSR and reduced-motion safety.

## Migration and breaking changes

Move any existing center content to children. Replace stateIcon with children and visible adjacent result text where a non-color cue is needed. Remove callers that relied on children replacing the ring. Keep state, color, size and caller ARIA overrides. CircularProgress remains a separate determinate progressbar and is not changed by this ADR.

This supersedes ADR 0031 and its earlier plan wording. ADR 0032 is updated only to crosslink the preserved CircularProgress boundary.

## Consequences and verification

The center content keeps identity and position through loading→success/error and rapid reversals. Status labels remain available even with children. Test all state pairs, ring geometry and colors, children stability, naming precedence, ignored old props, ref behavior, SSR output, reduced motion and Button loading composition. Browser review must compare loading, transition start/midpoint/final state, both terminal outcomes, repeat/retry, light/dark/accent contrast and visible non-color outcomes at 320px and 1024px+. The loading-flow example uses sibling Buttons, maintains focus on the next primary action, includes no timer/network request and has no more than two action controls in a state.

## Update (2027-01-02)

The earlier “24px SVG” wording referred to the SVG viewBox units, not to its rendered CSS size. The ring viewport fills the 32/40/48px `sm`/`md`/`lg` Spinner control box so the ring visibly scales with its size. The stable decorative content slot is inset by 20%, circularly clipped, and constrains direct children to its bounds. This clarifies rendered sizing and prevents children from colliding with the ring; state behavior, public props and reduced-motion behavior are unchanged.

## References

- [IBM Carbon InlineLoading story](https://github.com/carbon-design-system/carbon/blob/8d12690183204c70a3dbcad291e1871f3fe7bb37/packages/react/src/components/InlineLoading/InlineLoading.stories.js#L41-L108), implementation and [styles](https://github.com/carbon-design-system/carbon/blob/8d12690183204c70a3dbcad291e1871f3fe7bb37/packages/styles/scss/components/inline-loading/_inline-loading.scss#L24-L74), accessed 2027-01-02.
- [React Hot Toast 2.6.0 promise lifecycle](https://github.com/timolins/react-hot-toast/blob/v2.6.0/src/core/toast.ts#L108-L156), [ToastIcon](https://github.com/timolins/react-hot-toast/blob/v2.6.0/src/components/toast-icon.tsx#L9-L75), [success circle](https://github.com/timolins/react-hot-toast/blob/v2.6.0/src/components/checkmark.tsx#L34-L52), and [error circle](https://github.com/timolins/react-hot-toast/blob/v2.6.0/src/components/error.tsx#L38-L68), accessed 2027-01-02.
- [ADR 0022](0022-no-icons-in-ui-package.md), [ADR 0031](0031-spinner-center.md), [ADR 0032](0032-circular-progress.md), and [ADR 0045](0045-timing.md).
