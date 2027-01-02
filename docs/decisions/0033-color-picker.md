# ADR 0033: ColorPicker

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2; binding amendment #70; independent reviews T11 #83 PASS, T12 #86 PASS).

## Context

Minis Forms has field primitives (`Field`/`FieldContext`/`useFieldControl`, `Input`, `Slider`, `Button`) and the responsive `FieldPopup`/`useFieldPopup` overlay (bottom-start `Popover` at or above `48rem`, modal bottom `Sheet` below it), but no color picker. A color picker for Mini Apps must work on mobile with touch and safe areas, be usable by keyboard and assistive technology, participate in form submission (native `FormData` and React Hook Form `Controller`), and carry a simple interoperable value.

The design options trade off host dependence and accessibility. A native `<input type="color">` is accessible and familiar where supported, but its presentation and dialog behavior vary by browser/WebView and it cannot alone provide a consistent Minis Sheet layout or labeled channels. A swatch palette plus hex field is compact but cannot smoothly choose arbitrary colors. A custom 2D saturation/value plane with hue slider matches some popular pickers but requires pointer-drag semantics, a two-axis keyboard model, HSV/sRGB rounding and additional focus handling. `src/lib/contrast.ts` contains a private color parser for contrast selection only and is not an API for parsing/formatting picker values.

## Decision

Add `ColorPicker` in the **Forms** catalog with the standard public trio `ColorPicker`, `colorPickerVariants`, `ColorPickerProps`, a root with direct ref/field-control wiring, `data-slot` root and parts, and opaque sRGB `#RRGGBB` values only in v1.

### Public API

- Value: `value?: string`, `defaultValue?: string` (default `#000000`), `onValueChange?: (value: string) => void`, following the shared controlled/uncontrolled contract (`useControllableState`: controlled wins, one callback per user change, no callback on prop sync). Emitted values are canonical uppercase `#RRGGBB`.
- External `value`/`defaultValue` accept `#RRGGBB` case-insensitively; a malformed external value displays as black (`#000000`) without invoking `onValueChange`. The hex editor accepts six hex digits with an optional leading `#` and normalizes to uppercase `#RRGGBB` on valid commit.
- Open state: `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean) => void`.
- Other props: `disabled?: boolean`; `name?: string`; `dialogLabel?: string` defaulting to `Choose color`; standard `className`/styling props. Conflicting native `value`, `defaultValue`, `onChange`, `name`, `type` and `children` are omitted. The component ref targets the trigger field control, consistent with field components.
- v1 deliberately has no alpha/opacity, no P3/wide-gamut format, no presets/swatches and no Apply/Cancel staging.

### Trigger and form integration

- One named `Button` trigger consumes `Field`/`useFieldControl` (the only consumer of the outer field context). It shows a color swatch hidden from assistive technology plus the visible hex text; its accessible name comes from the surrounding `Field` or caller `aria-label`. It is `type="button"`, forwards disabled/invalid/description semantics from the field, and exposes `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` pointing to the popup dialog id only while open.
- One hidden native `<input type="hidden">` submits the canonical uppercase value under `name` unless `disabled`; its DOM attributes are limited to type, name, value and disabled (no field ids or ARIA). It excludes the value from `FormData` when disabled and works with React Hook Form `Controller` through the controlled value contract.
- Disabled closes any open editor and cannot open it; pressing the trigger toggles open state when enabled.

### Responsive editor (hybrid)

Use the existing `useFieldPopup` and `FieldPopup` responsive plumbing: at or above `48rem` a bottom-start `Popover` with named `dialog` role, below `48rem` a modal bottom `Sheet` with safe-area padding, focus trap, internal scrolling and host Back ownership (one host Back registration per open surface). The dialog's accessible name is `dialogLabel` (default `Choose color`). Escape, outside press and host Back close and return focus to the trigger under the shared overlay rules.

The editor contains, in order:

1. A native `<input type="color">` labelled `Pick color` as a shortcut to the system palette on hosts that support it. Its platform dialog and controls remain host-owned: Escape while the system picker is open belongs to that dialog first, and platform chooser behavior is not emulated.
2. Three visibly labelled native `Slider` controls for the **Red**, **Green** and **Blue** channels, each range `0–255`, step `1`, keyboard-operable with arrow keys and touch-friendly.
3. A hex `Input` labelled **Hex** with its own hint and `aria-invalid` error text. Valid six-digit input (optional `#`) commits immediately; incomplete or invalid text remains an editable draft, stays uncommitted and shows the independent error/hint.
4. One `Done` button at the bottom that closes the dialog without an extra commit.

First focus goes to the system color control when the dialog opens (wide `FloatingFocusManager` initial focus and the `useFieldPopup` focus selector agree). Tab moves through the native color control, RGB sliders, hex input and Done; every control has a visible focus ring and explicit accessible name.

Valid changes from any editor control (native picker change, slider step/drag, valid hex entry) update the color immediately and call `onValueChange` once with the canonical uppercase value. If a controlled parent refuses the change, the displayed value returns to the canonical committed value. Invalid hex text is editable until blur or close, where it is discarded; it never commits. `Done` closes without another callback.

### Field-context isolation

Wrap the entire editor, including `Done`, in `<FieldContext value={null}>`. Only the trigger consumes the outer field context: the outer `Field` id, `aria-describedby` and invalid state land on the trigger and never on the hidden input, native color input, RGB sliders, hex input or `Done` (also across the portal). Each inner control has its own explicit label; the Hex input owns its independent error/hint wiring.

### Pure color utilities and reuse

- Add `src/lib/color.ts` with small pure sRGB `#RRGGBB` ↔ `{ r, g, b }` parsing, formatting and normalization helpers plus focused colocated tests. Do not widen `src/lib/contrast.ts`.
- Reuse `Button` (trigger), `Field`/`useFieldControl`/`FieldContext`, `Input` (hex), `Slider` (RGB channels), `useFieldPopup` + `FieldPopup` (responsive Popover/Sheet, safe area, focus, host Back) and the shared overlay dismissal rules.
- No new runtime dependency, no icon dependency or icon exports (ADR 0022), no new tokens, and no custom pointer-only saturation/value canvas.

### UX map

- **Closed**: trigger shows swatch plus canonical hex text; a malformed external value shows black.
- **Open (wide Popover / narrow bottom Sheet)**: named dialog with the current color reflected in the native color input, all three RGB sliders and the hex field; first focus on the system color control.
- **Edit**: native picker, slider drag/arrow or valid hex updates all controls and the trigger immediately; one callback per valid change.
- **Invalid hex draft**: text stays editable with `aria-invalid` and hint; no commit; blur or close discards it back to the canonical value.
- **Done**: closes, returns focus to the trigger and emits no extra callback.
- **Escape / outside / host Back**: close under FieldPopup rules, discard invalid draft and keep the committed value.
- **Disabled**: muted non-interactive trigger, no open, open editor closes, hidden input excluded from submission.
- **Mobile**: bottom Sheet uses safe-area padding, full-width touch targets and internal scroll; **desktop**: anchored bottom-start Popover with the same controls.

### Accessibility

- Trigger: Field-provided or explicit accessible name, swatch hidden from AT with visible hex text, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` only while open, focus ring.
- Editor: named dialog, independently named native color input, three range sliders, labelled hex input with its own error/hint, labelled Done; visible focus; native slider arrow-key support; Sheet modal focus trap; focus returns to the trigger on close.
- The native color chooser is host UI; do not intercept its Escape or trap it. Test stacking and focus return in the host.

## Alternatives rejected

1. **Native `<input type="color">` only**: simplest and system-consistent, but browser/WebView presentation and available features vary, there is no consistent Minis Sheet on mobile, and no labeled RGB/hex controls or controlled hex draft error semantics.
2. **Swatch palette plus hex entry only**: compact and accessible but restricts arbitrary color choice; presets are not part of the approved v1 anyway.
3. **Custom 2D saturation/value plane plus hue slider**: closest to common library pickers but needs pointer-drag semantics, a two-axis keyboard model, HSV↔sRGB rounding and extra focus/ARIA controls; over-scoped for opaque `#RRGGBB` v1 and not justified by a caller. Could be added later through an approved spec.
4. **Alpha, P3/wide gamut or preset swatches in v1**: change the value format, parsing, ARIA and mobile layout without an approved product need.
5. **Popover-only or Sheet-only presentation**: `FieldPopup` already provides the responsive bottom-start Popover / modal bottom Sheet split used by other field pickers; a single presentation would lose either mobile touch layout or desktop anchoring.

Evidence: MDN notes native color input UI varies by browser; Apple HIG recommends the system picker where available; React Spectrum's `ColorArea` documents the two-axis keyboard model (not adopted here); Ant Design ColorPicker and Mantine ColorPicker document controlled color and channel patterns; Minis `FieldContext`, `Input`, `Slider` and `FieldPopup` already exist (T5 #30, T4 #34).

## Consequences

- Adds Forms `ColorPicker` (component, recipe, props type) and the pure `lib/color.ts`; no new runtime dependency, token or icon export.
- Form submission works natively through one hidden named input and through controlled RHF `Controller`; the outer `Field` association stays only on the trigger.
- Verification: `lib/color.ts` tests (red/black round-trip, uppercase canonical, optional `#` entry, invalid/malformed input); component tests for controlled/uncontrolled values, default black, malformed external fallback without callback, one callback per valid edit, invalid/incomplete hex draft with `aria-invalid` and discard on blur/close, controlled refusal restoring canonical, Done closing without another callback, disabled closing and excluding submission, hidden input `FormData`/uppercase/`Controller`; Field isolation across the portal (outer id/description/invalid only on trigger, independent inner labels and hex error); keyboard (first focus system control, Tab order, slider arrows, Sheet trap, Escape/outside/Back close and focus return, native picker Escape not intercepted); responsive breakpoint at `48rem`; host Back; Storybook story with a Field-wrapped controlled example and disabled/invalid states; browser evidence at 320/414/1024 widths, light/dark/accent themes, touch targets, Sheet safe area/scroll, Popover placement/flip, focus rings and reduced motion.

## Update (2027-01-02): dialogLabel renamed to dialogTitle

[ADR 0036](0036-ui-api-audit-additions.md) replaced the public `dialogLabel` prop with `dialogTitle` and added the per-part `labels` overrides (`pickColor`, `red`, `green`, `blue`, `hex`, `hexDescription`, `hexError`, `done`). The `dialogLabel` references in the 2026-12-31 decision above are historical; the current public API and migrations are recorded in ADR 0036 line 57 and the ColorPicker row of its label table.
