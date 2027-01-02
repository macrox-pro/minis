# ADR 0032: CircularProgress

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2; independent reviews T11 #83 PASS, T12 #86 PASS).

## Context

Minis has two progress surfaces and neither fits a determinate radial indicator with centered content. `Spinner` is an indeterminate `role="status"` activity ring with no value or maximum. `Progress` is a horizontal bar or segmented steps; its layout, completed-step coloring and lack of a children slot are specific to that contract. Product callers need a determinate circular value indicator, commonly with a percentage or icon centered inside the ring, that exposes numeric progress semantics.

## Decision

Add a separate `CircularProgress` component in the **Feedback** catalog with the standard public trio `CircularProgress`, `circularProgressVariants` and `CircularProgressProps`, a root `div[data-slot="circular-progress"]` with a direct ref, and named internal parts.

### Contract

- Props: `value: number` is required; `max?: number` defaults to `100`; `size?: 'sm' | 'md' | 'lg'` defaults to `'md'`; `children?: ReactNode` fills one centered decorative content slot. Native `div` props such as `className`, `aria-*` and `ref` forward to the root; conflicting `children` typing is omitted from the native props and replaced by the centered content contract.
- Root semantics: `role="progressbar"`, `aria-valuemin={0}`, `aria-valuemax={normalizedMax}`, `aria-valuenow={clampedValue}`. The caller supplies the accessible name through `aria-label` or `aria-labelledby` and may supply `aria-valuetext` for formatted values. The component does not render a live `status` announcement.
- Normalization: share one small helper module `src/lib/progress.ts` with `Progress` (preserving Progress's steps fallback of `1`; CircularProgress uses the default `100` fallback). A finite positive `max` is used as-is; otherwise `max` falls back to `100`. `NaN` values become `0`; values are clamped to `[0, normalizedMax]`. Compute the normalized maximum and current value once and use the same results for both the arc geometry and ARIA attributes.
- Indicator DOM: one static SVG (`aria-hidden="true"`, no focusable nodes) containing a track and an arc. The arc starts at 12 o'clock and advances clockwise in proportion to `clampedValue / normalizedMax`; at `value >= max` it closes the ring. The arc strokes with `currentColor`; the track uses the existing border token. There is no rotation, animation, transition or timer.
- Sizes: `sm`, `md` and `lg` reuse the existing control-size scale and tokens; no new design tokens.
- Centered content: `children` render inside one stationary, decorative center part over the ring (for example `data-slot="circular-progress-content"`). The slot is not focusable, is hidden from assistive technology as decoration, and never provides the indicator's accessible name; values or labels for assistive technology come from the ARIA attributes above.

### UX map

- **0%**: track visible, arc empty or zero-length; centered content remains centered.
- **Partial value**: arc grows clockwise from the top; center content (number, icon or stop/cross glyph) is stationary.
- **Maximum**: arc closes the full ring; centered content stays centered; numeric state reads the normalized maximum.
- **Out of range**: out-of-range values clamp to 0 or `max` for both the arc and ARIA; `NaN` renders as 0; an invalid `max` falls back to 100.
- **Sizes**: `sm`, `md` and `lg` keep the same stroke-to-content balance; long centered text wraps or is constrained without overflowing the ring.
- **Custom maximum**: `max` other than 100 scales the arc and the announced range together.

### Accessibility

- A single `progressbar` root exposes `min=0`, normalized `max` and normalized `now`; callers provide the accessible name and optional `aria-valuetext`.
- The SVG track/arc is hidden from assistive technology; there are no focusable nodes, keyboard handlers, actions or focus traps.
- Centered content is decoration; when it visually repeats the value (for example "70%"), callers may mirror that in `aria-valuetext` or a label. Color is never the sole carrier of progress because the numeric ARIA state is always present.
- No live announcements, reduced-motion concerns or animations are introduced; the component renders identically on the server and client.

### Reuse

- Share only the value/max normalization helper in `src/lib/progress.ts` with `Progress`; `Progress` keeps its bar/steps behavior, gradients, colors and children exclusion unchanged.
- Reuse `tv`/`defineVariants` through `src/lib/cn.ts`, existing control-size, spacing, border and semantic color tokens.
- No icon dependency or exported icon components (ADR 0022); `children` is caller `ReactNode`. No new runtime dependency.

## Alternatives rejected

1. **Wrap or extend `Spinner`**: Spinner is indeterminate and has no value/max/progressbar semantics; adding determinism to it would change its role and status contract.
2. **Add a circular variant to `Progress`**: would couple the radial geometry and center-content slot to Progress's bar/steps recipes, completed-step coloring and children exclusion; one component with two unrelated layout contracts adds conditionals without reuse.
3. **Generalized indicator framework or third-party circular-progress dependency**: adds public abstraction or a runtime dependency with one caller; the static SVG track/arc is small and dependency-free.
4. **Add an indeterminate mode to `CircularProgress`**: overlaps `Spinner` and would need a second status/announcement and motion contract.

## Consequences

- Adds Feedback `CircularProgress` (component, recipe, props type) exported through the UI and root barrels; the integration owner updates catalog, docs and `docs/llms.txt`.
- `Progress` behavior is unchanged; the shared normalization helper covers both components.
- Verification: unit tests cover 0, partial, maximum and clamped values; `NaN` value and invalid/custom `max`; progressbar role, accessible name, `aria-valuemin/max/now` and `aria-valuetext`; arc geometry at 0/25/50/100 (top start, clockwise, full ring at max); centered caller content (decorative, non-focusable, aria-hidden wrapper); sizes; no animation or live region; SSR markup. One consolidated Storybook story covers values, sizes and centered content; browser evidence checks ring/content alignment and overflow at 320 and 1024 widths in light/dark/accent themes.

## Update (2027-01-02): Spinner remains indeterminate

[ADR 0040](0040-spinner-states.md) updates Spinner’s states and centered
children contract. It does not change this component: CircularProgress remains
determinate, keeps its progressbar semantics, normalized numeric value and
caller-provided decorative center. Keep it distinct from Spinner’s status role.
