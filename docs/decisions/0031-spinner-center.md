# ADR 0031: Spinner centered content

Status: superseded by ADR 0040 (2027-01-02)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2; independent reviews T11 #83 PASS, T12 #86 PASS).

## Context

`Spinner` is Minis' indeterminate activity indicator. Its root is a `role="status"` element with `aria-live="polite"` and a default accessible name of `Loading`, wrapping a reduced-motion-safe SVG ring that inherits `currentColor`. Its documented `children` contract replaces that ring entirely, so callers with custom rings depend on `children` keeping that meaning.

Callers now need a small decorative icon or glyph centered over the default ring (for example a stop/cross mark in a cancel button or a compact status symbol). Two existing implementation details block a naive overlay: the root recipe applies `[&_svg]:size-*` to every descendant SVG, which would resize a caller icon to the ring size, and the default status name is derived from `children == null`, so reusing `children` for centered content would change both sizing and the custom-ring contract.

## Decision

Add an additive `center?: ReactNode` prop to `Spinner`. The public trio stays `Spinner`, `spinnerVariants`, `SpinnerProps`; no new component, export, subpath, dependency or token is added.

### Contract

- `center` renders centered over the default SVG ring only. `children` keep their replacement semantics and take precedence: when `children` is supplied, it replaces the ring and `center` is not rendered.
- Centered content is rendered inside one stationary, decorative span (`data-slot="spinner-center"`) that is `aria-hidden="true"` and contains no focusable or interactive element. It is not animated and does not rotate with the ring.
- Scope the recipe's SVG sizing to the default ring part (for example a `spinner-ring` wrapper or equivalent selector) so the `size` variant sizes the ring while a caller SVG inside `center` keeps its own dimensions.
- Preserve the status contract: `role="status"`, `aria-live="polite"` and the default `Loading` accessible name when `children` is absent (whether or not `center` is present), caller overrides through native props, `size`/`color` variants, and the `animate-spin motion-reduce:animate-none` ring behavior.
- `center` accepts caller `ReactNode` only. Minis does not import an icon library or export icon components (ADR 0022).

### UX map

- **Loading**: the ring spins; optional centered glyph remains stationary and visually centered at every `size` (`sm`, `md`, `lg`) and `color` variant.
- **Stop/cancel composition**: keep a persistent status row with a decorative `Spinner` (`aria-hidden="true"`) and one polite live status message. A sibling native `Button` owns the Cancel or Retry action and its accessible name. `Spinner` itself is not the action button.
- **Custom ring**: existing `children` content renders exactly as before; no center overlay is shown.

### Accessibility

- `center` is `aria-hidden` and non-focusable, so decorative icons/glyphs are never announced or added to the tab order.
- The Spinner status name remains `Loading` by default, overridable by the caller. When a separate polite status message carries the announcement, the caller may set `aria-hidden="true"` on a decorative Spinner; the sibling action button keeps its own accessible name.
- No interactive controls belong inside `center`; action controls are siblings of the status row. Keep one live region for the operation status. `Spinner` does not trap focus.
- The reduced-motion rule disables ring rotation; the center content is already stationary.

### Reuse and boundaries

- Reuse the existing Spinner recipe, `size`/`color` variants, `currentColor` ring, `motion-reduce` handling and `tv` styling through `src/lib/cn.ts`.
- No overlay, portal, safe area, host Back handling or icon export is added. `Spinner` remains independent of `Button`; the stop example is caller composition.

## Alternatives rejected

1. **Reinterpret `children` as centered content**: breaks the documented custom-ring contract and existing callers that pass a replacement ring; also changes the `Loading` name derivation.
2. **Require callers to overlay content themselves**: repeats sizing and centering logic in every caller, drifts from ring dimensions, and makes the Spinner unable to keep ring and content aligned.
3. **Make Spinner a button or accept an action/onClick for stop**: turns a polite status indicator into an interactive widget with conflicting role, focus and live-announcement behavior. A separate labelled button is the correct composition.
4. **Add a separate `SpinnerWithContent` component or sizing props**: adds public surface for one additive slot with no independent behavior.

## Consequences

- `Spinner` gains one optional prop and one internal centered part; all existing behavior (custom `children` replacement, status naming, sizes, colors, reduced motion) is preserved.
- Callers can place decorative content inside the default ring. The stop example uses a persistent polite status row and a sibling action button; the optional `center` API and caller-selected content remain unchanged.
- Verification: tests cover the default ring, custom `children` replacing the ring and winning over `center`, centered content in a stationary `aria-hidden` non-focusable span, ring-only SVG sizing not resizing a nested caller icon, unchanged and overridable status semantics, reduced-motion behavior, and a persistent polite status row with a sibling Cancel/Retry button. Verify caller-selected glyph sizing and centering in Storybook/browser at narrow and wide widths.

## Update (2026-12-31): centered ring geometry

The default ring keeps its existing icon-scale geometry when `center` is absent:
16px at `sm`, 24px at `md`, and 24px at `lg`, using the `r=9` / `M21` ring
path. When `center` is present, the ring fills the full control box: 32px,
40px, and 48px, using the `r=10` / `M22` path. A private centered-ring recipe
choice supplies these dimensions; the public API and `spinnerVariants` root
recipe do not change. Callers may choose icon-scale glyphs of 16px, 20px, and
24px as visual examples; Spinner does not size caller content. Existing
`children` precedence, status naming, decorative center semantics, and
reduced-motion behavior remain as documented above.

## Update (2026-12-31): persistent stop status composition

This update supersedes the earlier stop/cancel example and verification wording
above wherever they placed the Spinner inside the action button. The approved
composition keeps a persistent status row with a decorative, `aria-hidden`
Spinner and one polite live status message, then places a native `Button` named
Cancel or Retry beside it as a sibling. The status stays mounted as local demo
state changes; the example uses no timer or network request.

This composition does not change the general Spinner API: `center` remains an
optional caller-provided decorative slot, `children` still replace the default
ring, and the caller controls the dimensions of centered content.

## Update (2026-12-31): caller-owned completion states

Add caller-controlled presentation states to `Spinner` without changing its
existing exports: `state?: 'loading' | 'success' | 'error'` defaults to
`loading`. Spinner does not own transitions, add timers, or expose a new
component, type, variant, token, dependency, or package subpath.

- With no `children`, the root remains `role="status"` and
  `aria-live="polite"`, and its generated accessible name follows the state:
  `Loading`, `Success`, or `Error`. Native span props are spread last so caller
  values such as `aria-label`, `aria-hidden`, `role`, `aria-live`, and `ref`
  remain overridable. When `children` are supplied, they replace all built-in
  status content, take precedence over `center` and `stateIcon`, and suppress
  the generated label.
- Loading keeps the existing reduced-motion-safe ring and optional decorative
  `center`. Success and error are static, ignore `center`, and default to the
  private `CheckIcon` and `CloseIcon` from `icons.tsx` (ADR 0022). The state
  colors default to accent, success, and destructive for loading, success, and
  error; an explicit `color` wins for every state.
- `stateIcon?: ReactNode` decoratively overrides the default glyph for success
  and error and is ignored while loading. The glyph sits inside a stationary,
  pointer-events-none, `aria-hidden` inline-flex wrapper sized 16/24/24px for
  `sm`/`md`/`lg`. The default private glyph uses `size-full` and `currentColor`.
  Caller-provided icons should be decorative, non-interactive, sized with
  `size-full`, and inherit `currentColor`; Spinner does not resize descendants.
- The loading demo begins idle without a Spinner, then uses sibling Minis
  Buttons for Start, Succeed/Fail, and Retry. One Spinner supplies the polite
  status for each active state. Transitions are local and caller-owned, there
  are no timers or network work, and keyboard focus follows the primary action
  across each transition.

This update supersedes earlier Loading-only label and stop/cancel demo wording
where it conflicts with the state-aware accessible name and button-driven
loading/success/error flow. It does not change the earlier centered-ring
geometry or custom-children replacement contracts.

## Update (2027-01-02): Spinner uses one persistent content slot

This decision is superseded by [ADR 0040](0040-spinner-states.md), accepted
2027-01-02. Spinner keeps its caller-controlled loading, success and error
states but removes center, stateIcon and built-in completion glyphs. Children
are now the sole stationary content slot and do not replace the semantic ring.
The former center geometry and custom-children replacement clauses above are
historical. The separate determinate CircularProgress contract remains in
[ADR 0032](0032-circular-progress.md).
