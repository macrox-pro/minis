# ADR 0009: Forms value contract

Status: accepted

Context: Composite form controls did not interoperate with controlled form libraries.
`Switch` rendered a `button role="switch"`, so `react-hook-form` `register()` could
not attach a native input. `SegmentedControl` and `PinInput` put `ref` and `id` on a
non-focusable wrapper `div`. `Slider` never called its single-mode `onValueChange`
(it was spread onto the native input as an unknown prop) and its range mode dropped
`onBlur`, `onFocus`, and `onKeyDown`. Mini App kits solve this with hidden native
inputs: Telegram UI `Switch` and `Selectable` render a visually hidden
`<input>` inside the visible control.

Decision: Every form control follows one contract.

- The focusable native input owns `id`, `ref`, `name`, `disabled`, `aria-*`,
  `onBlur`, and `onFocus`. For composite controls these land on the first cell,
  first radio, or first thumb.
- A control is uncontrolled when its value prop is omitted.
- `{...register(name)}` works on Input, Textarea, Select, Checkbox, Radio, single
  Slider, Switch, and SegmentedControl; the library adds no form dependency.
- `Controller` wires the value-first callbacks (`onValueChange`, `onCheckedChange`)
  with `value={field.value}`, `onBlur={field.onBlur}`, `name={field.name}`,
  `ref={field.ref}`. Range Slider and PinInput are Controller-only because no single
  native input holds their value.
- The locked callback names stay verbatim: `onValueChange`, `onCheckedChange`,
  `onOpenChange`, `onPageChange`, `onCurrentChange`, and CalendarStrip `date`/`onChange`.
- Where the visible part is no longer the input, focus and disabled visuals move to
  input-driven variants: `peer-focus-visible:` / `peer-disabled:` (Switch) and
  `has-[:focus-visible]:` / `has-[:disabled]:` (SegmentedControl).

Consequences: `Switch` and `SegmentedControl` DOM changes are breaking for styling
and tests that assumed a `button` root; recipes live in `docs/forms.md`. Native form
submission gains the values for free (checkbox, radios under one `name`, and range
thumbs under one `name` submit two entries). `PinInput` blurs once for the whole
group instead of per cell.

## Update (2026-12-25)

`register()` no longer claims Switch, single Slider, and SegmentedControl. The
native inputs stay (submission and the attribute contract are unchanged), but the
value wiring fails: these controls hold their visual state in component state, so
`defaultValues` and `reset()` are not reflected in the UI and `getValues()`
diverges from what is rendered. On `SegmentedControl` the `register()` `onChange`
lands on the root `div` while `react-hook-form` sees only the first radio through
`ref`, so selecting another segment reports `null`. The documented and
storybook-demonstrated wiring for Switch, Slider (single and range),
SegmentedControl, PinInput, and CalendarStrip is `Controller` with the value-first
callback, with `Field` placed inside `render` so the label reaches the control.
No public API changed.
