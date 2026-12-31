# ADR 0031: Spinner centered content

Status: accepted (2026-12-31)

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
- **Stop/cancel composition**: a separate labelled `IconButton` (or `Button`) owns the action and accessible name (for example "Stop"), containing an `aria-hidden` `Spinner` and a caller-supplied cross/stop glyph in `center`. Pressing the button invokes the stop action. `Spinner` itself never becomes a button and adds no nested live announcement.
- **Custom ring**: existing `children` content renders exactly as before; no center overlay is shown.

### Accessibility

- `center` is `aria-hidden` and non-focusable, so decorative icons/glyphs are never announced or added to the tab order.
- The Spinner status name remains `Loading` by default, overridable by the caller; when the Spinner is decorative inside a labelled action button, the caller sets `aria-hidden="true"` on the Spinner and the button carries the accessible name.
- No interactive controls belong inside `center`; actions stay in the surrounding labelled button. `Spinner` does not add a second live region or trap focus.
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
- Callers can place a decorative icon or glyph inside the default ring; stop controls are composed as an externally labelled button around an `aria-hidden` Spinner and caller glyph.
- Verification: tests cover the default ring, custom `children` replacing the ring and winning over `center`, centered content in a stationary `aria-hidden` non-focusable span, ring-only SVG sizing not resizing a nested caller icon, unchanged and overridable status semantics, reduced-motion behavior, and an accessible stop-button example without nested focusable/live content. Extend the existing replacement/size story with centered content and the stop composition; verify icon dimensions, centering and nested SVG sizing in Storybook/browser at narrow and wide widths.
