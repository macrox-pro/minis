# Forms compatibility

`@macrox-pro/minis` has no form-library dependency. Every form control follows one
contract (ADR 0009) so both `react-hook-form` `register()` and `Controller` work
without adapters.

## Labels and orientation

Use one control per Field. With sibling Label and Input elements, Field supplies a shared identifier and merges description and error IDs. If the control sets an explicit `id`, pair it with `htmlFor`. A native or third-party control that forwards props can use the `label` shorthand as a direct child.

```tsx
<Field description="Used for account notices.">
  <Label>Email</Label>
  <Input type="email" placeholder="you@example.com" />
</Field>
```

Changing orientation preserves the mounted control. Horizontal descriptions and errors align with the label. A false or empty error does not mark the control invalid. Input, NativeSelect, Select, Textarea, PinInput and Slider keep their adornment wrapper mounted even without icons. Use the control's own ref or data slot when targeting the native element.

Field labels name the group for SegmentedControl, PinInput, CalendarStrip, Calendar, CalendarRange and a range Slider. Clicking the label does not select the first option. A DatePicker trigger is a native button, so its label names the control and clicking the label opens the overlay. Individual radio labels and digit and thumb names stay available.

Set `orientation="horizontal"` for a checkbox, radio or switch with a regular-weight label beside it. Existing forms that relied on automatic placement need to set this prop. Vertical labels default to semibold.

## The rules

1. The focusable native input owns `id`, `ref`, `name`, `disabled`, the `aria-*`
   attributes, `onBlur`, and `onFocus` for simple inputs. Composite controls put the ref and id on the first cell, radio or thumb. Group names belong to the group. PinInput submits through a hidden input and reports blur on leaving the group. CalendarStrip uses the strip ref and day buttons.
2. A control is uncontrolled when its value prop is omitted.
3. `register()` drives the five plain native inputs: Input, Textarea,
   NativeSelect, Checkbox, and Radio. The stateful controls keep their visual
   state inside the component (or across inputs `react-hook-form` never sees),
   so `register()` cannot feed them: `defaultValues` and `reset()` are not
   reflected in the UI and `getValues()` diverges from what is rendered.
   Switch, Slider (single and range), SegmentedControl, PinInput, CalendarStrip,
   Calendar, CalendarRange, DatePicker, DateInput, TimeInput, TimePicker,
   Select, MultiSelect, and ColorPicker are wired through `Controller` with their value-first
   callback.
4. `Controller` wires `value={field.value}`, the value-first callback as
   `field.onChange`, plus `onBlur={field.onBlur}`, `name={field.name}`,
   `ref={field.ref}`. Place `Field` inside `render` (not around `Controller`):
   `Field` associates its label with the control child, and `Controller`
   forwards nothing it wraps.
5. Select family (ADR 0019, ADR 0023 and ADR 0024): `NativeSelect` is the native
   `<select>` and works with `register()`, ref, `name` and native constraint
   validation. `Select` (value `string | null`) and `MultiSelect` (value
   `string[]`) are Controller controls. With `editable` omitted or `false`,
   the custom select uses a button; with `editable={true}`, it uses an inline
   text input. `ref`, `id`, field `aria-*`, `disabled`, focus and native event
   types target the active element: `HTMLButtonElement` in button mode and
   `HTMLInputElement` in editable mode. `Controller` works with either branch;
   `register()` does not. Composite `onBlur` fires once when focus leaves the
   field plus popup. Both controls submit through hidden inputs but do not
   provide constraint validation: `Select` renders one hidden
   `input[data-slot=select-value]` only when `name` is set, the control is not
   disabled and the committed value is non-null; `MultiSelect` renders one
   hidden input per committed selected value in order only when `name` is set
   and enabled. Draft query text never submits. Disabled controls omit hidden
   inputs. Put validation rules on the `Controller` and surface errors through
   `Field`/`aria-invalid`; `reset()` flows through the controlled value. Map
   `value={field.value ?? (multiple ? [] : null)}` for `Select`/`MultiSelect`.

## Control matrix

| Control            | Native element                                  | `register()` | `Controller`      | Callback payload                                               |
| ------------------ | ----------------------------------------------- | ------------ | ----------------- | -------------------------------------------------------------- |
| `Input`            | `input`                                         | yes          | optional          | `onChange` event                                               |
| `Textarea`         | `textarea`                                      | yes          | optional          | `onChange` event                                               |
| `NativeSelect`     | `select`                                        | yes          | optional          | `onChange` event                                               |
| `Select`           | button or inline input + hidden input (`name`)  | no           | required          | `string \| null` (value accepts `string \| null`)              |
| `MultiSelect`      | button or inline input + hidden inputs (`name`) | no           | required          | `string[]` (value accepts `string[]`)                          |
| `ColorPicker`      | button trigger + hidden input (`name`)          | no           | required          | `#RRGGBB` through `onValueChange`                              |
| `Checkbox`         | `input type=checkbox`                           | yes          | optional          | `onChange` event                                               |
| `Radio`            | `input type=radio`                              | yes          | optional          | `onChange` event                                               |
| `Switch`           | hidden `input type=checkbox role=switch`        | no           | `onCheckedChange` | `boolean`                                                      |
| `Slider` single    | `input type=range`                              | no           | `onValueChange`   | number through `onValueChange`, event through `onChange`       |
| `Slider` range     | two thumbs sharing `name`                       | no           | `onValueChange`   | `[number, number]`                                             |
| `SegmentedControl` | one radio per item under one `name`             | no           | `onValueChange`   | `string`                                                       |
| `PinInput`         | digit cells                                     | no           | `onValueChange`   | `string`                                                       |
| `CalendarStrip`    | buttons                                         | no           | `date`/`onChange` | `Date`                                                         |
| `Calendar`         | buttons                                         | no           | `onValueChange`   | `Date` (value accepts `Date \| null`)                          |
| `CalendarRange`    | buttons                                         | no           | `onValueChange`   | `{ from: Date; to?: Date }` (value accepts `null`)             |
| `DatePicker`       | button trigger                                  | no           | `onValueChange`   | `Date` (value accepts `Date \| null`; open via `onOpenChange`) |
| `DateInput`        | `input` (optional picker button)                | no           | `onValueChange`   | `Date \| null` (value accepts `Date \| null`)                  |
| `TimeInput`        | `input` (optional picker button)                | no           | `onValueChange`   | `'HH:mm' \| null` (value accepts `'HH:mm' \| null`)            |
| `TimePicker`       | two wheel listbox columns                       | no           | `onValueChange`   | `'HH:mm' \| null` (value accepts `'HH:mm' \| null`)            |

Native form submission: `Switch`, `SegmentedControl`, and range `Slider` submit
under one `name` (the range submits two entries). `PinInput` submits through its
hidden input. `DateInput` and `TimeInput` submit their displayed masked string
under `name`; the optional picker button is `type="button"` and never submits.
`Select` submits one hidden value under `name` when non-null and enabled;
`MultiSelect` submits one hidden entry per selected value in order when
enabled. `ColorPicker` submits its canonical uppercase `#RRGGBB` value through
one hidden input when named and enabled. Hidden inputs are omitted when disabled and provide no constraint
validation (`required`, `pattern`, custom messages); validate through the
form library or the caller and reflect the error with `Field`/`aria-invalid`.

## Select family

`NativeSelect` keeps the platform menu and native form contract. `Select`
(single, `string | null`) and `MultiSelect` (`string[]`) share one accessible
listbox popup core (ADR 0019, ADR 0023 and ADR 0024):

- Non-editable mode uses a native button with `aria-haspopup="listbox"`,
  `aria-expanded` and `aria-controls`; it opens a non-modal `Popover` at or
  above `md` (48rem) and a modal bottom `Sheet` below it. The active overlay
  owns host Back once and focus returns to the button on close.
- Editable mode puts a text input combobox directly in the field. That input
  owns `id`, `ref`, label association, field `aria-*`, `disabled` and focus.
  It keeps `aria-autocomplete="list"`, `aria-haspopup="listbox"`,
  `aria-expanded`, `aria-controls` pointing to the popup listbox, and
  `aria-activedescendant` while an option or Create row is active. It uses the
  shared non-modal anchored popup at every width; the popup has no Sheet or
  dialog wrapper and opening keeps focus in the input. `Field` labels and
  descriptions attach to this input. A `Controller` ref works in either mode.
- In editable `MultiSelect`, a primary click directly on the enabled field's
  passive surface focuses the inline input and begins editing synchronously.
  The passive mousedown does not move focus to the wrapper. Disabled fields,
  interactive adornments or nested targets, prevented events and non-primary
  clicks do not activate the field. Caller event handlers keep their
  cancellation behavior. This passive-surface activation contract applies only
  to editable `MultiSelect`; `Select` adds no field-level activation handlers.
- Non-searchable popups focus the listbox, which owns `aria-activedescendant`;
  searchable popups (`Select` default off, `MultiSelect` default on) focus the
  search input combobox, which owns `aria-controls` and `aria-activedescendant`.
  Editable mode's inline field input is always the search combobox. Arrow keys
  move active options, Home/End and horizontal arrows preserve native caret
  movement, Enter picks or toggles, and Escape closes.
- Options are `{ value, label, icon?, description?, disabled?, custom? }`;
  `custom: true` marks caller-supplied options that can be removed from
  editable Manage options. `renderOption`
  replaces row content. `renderValue` replaces the non-editable Select button
  value or MultiSelect chip content; editable Select uses the option label or
  raw-value fallback and does not accept `renderValue`. `filterOption`,
  `empty`, `open`/`defaultOpen`/`onOpenChange`, controlled
  `searchValue`/`onSearchChange` and `before`/`after` adornments follow the
  approved API. There is no `animation`, `max` or `renderTag` prop.
- Long option lists use windowed rendering automatically above 50 filtered
  rows, including a Create row. `virtual={true}` always windows the list and
  `virtual={false}` renders every row for assistive-technology browsing. The
  active option stays mounted and visible for `aria-activedescendant`; rendered
  rows expose their position and total size. Row heights can vary, and keyboard
  movement scrolls to the active option immediately.
- `createOption` is available only with `editable={true}`. Its factory receives
  an outer-trimmed, non-empty query only when the user activates `Create
<query>` with Enter or click. Without a factory the trimmed query is both
  value and label and marks the created option `custom: true`. Exact values and case-insensitive trimmed labels in the full
  options source suppress Create and remain visible through custom filters;
  enabled collisions select/toggle normally, disabled collisions do nothing.
  Invalid results (empty value/label or any `disabled` property) throw before
  callbacks; factory errors propagate. Blur, Escape, Tab, outside press, paste
  and typing never create.
- The normal editable listbox has no Delete or Remove controls and no option
  row has an interactive descendant. With at least one custom option, an
  `Edit options` button outside the listbox opens a separate custom-only list.
  Each row has one real button named `Delete option <label>` with a private
  hidden close icon. Predefined and disabled options cannot be deleted.
  Deleting a selected custom Select option emits `null`; MultiSelect emits the
  remaining ordered values. Focus moves to the next Delete button or Done;
  deleting the last custom option, choosing Done, or pressing Escape returns
  to the input/listbox as documented in ADR 0023. MultiSelect chips keep their
  own remove buttons; Backspace removes the last chip only for an empty query
  with the caret at the input start. If that last selected option is disabled,
  Backspace leaves it selected. Clear selection removes enabled and raw values
  while preserving disabled selected values.
- With `onOptionsChange`, each create or removal calls back once with the next
  array and does not update the option view optimistically. Without it, local
  additions and external removals overlay options across prop identity changes
  until remount. Removing a local addition drops it without a tombstone; removing
  an external option keeps it hidden. Recreating a removed value replaces any
  prior local entry and stays visible over the hidden external value. An
  external option wins over a same-value local addition unless that external
  value was locally removed. Removing a selected Select option emits `null`;
  MultiSelect emits the remaining ordered array. Closed
  Select shows the committed label/raw fallback/placeholder; its open input
  shows a draft query. Escape, blur, outside press and Tab discard that draft.
  MultiSelect keeps committed chips beside its draft input. Its
  `chipsPlacement` defaults to `inline`; `below` moves chips into a wrapping
  row under the field while keeping the field compact. Non-editable below mode
  shows `${count} selected`, overridable with `renderSummary`; editable below
  mode keeps only the draft/placeholder in a full-width input. Hidden form
  inputs always submit committed values only.
- Composite `onBlur` fires once when focus leaves the field plus popup, so
  `field.onBlur` works directly. Hidden inputs submit with `FormData` but do not
  provide constraint validation.
- Removing one chip affects only its value. Clear removes enabled and raw
  selected values while preserving disabled selections. When an editable
  popup is closed, chip Remove and Clear restore focus to the inline input
  without reopening the popup; a controlled `open` prop still owns whether the
  popup opens. A standalone `Tag` is display content. `MultiSelect` supplies a
  separate named Remove action for each chip, so the Tag content itself is not
  the removal control.
- Forward Tab from the editable popup's `Edit options` or `Done` footer focuses
  the last enabled real control in the field composite, closes and inerts the
  popup, then lets the browser perform its native Tab navigation. Radio-group,
  positive-tabindex and end-of-page behavior follows the browser's order.

## ColorPicker

`ColorPicker` is a controlled or uncontrolled field button with a canonical
opaque `#RRGGBB` value. It opens a responsive editor as a `Popover` at wide
widths and a bottom `Sheet` on narrow screens. The editor combines a native
color input shortcut, labeled Red/Green/Blue `Slider`s, a hex `Input`, and a
Done action. `onValueChange` reports uppercase hex values; malformed external
values fall back to black. When `name` is present, one hidden input submits the
canonical value unless the control is disabled. `Field` names the trigger and
the editor dialog uses `dialogLabel` (default `Choose color`). Use
`Controller`, not `register()`, for form state.

## Recipes

```tsx
// Input, Textarea, NativeSelect, Checkbox, Radio — register() directly
<Input {...register('email')} />
<Textarea {...register('notes')} />
<NativeSelect {...register('city')}>…</NativeSelect>
<Checkbox {...register('subscribe')} />
```

```tsx
// Select — Controller, the value is string | null
<Controller
  name="city"
  control={control}
  rules={{ required: 'Choose a city' }}
  render={({ field, fieldState }) => (
    <Field label="City" error={fieldState.error?.message}>
      <Select
        options={[
          { value: 'msk', label: 'Moscow' },
          { value: 'spb', label: 'Petersburg' },
        ]}
        name={field.name}
        ref={field.ref}
        value={field.value ?? null}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        placeholder="Choose a city"
        searchable
      />
    </Field>
  )}
/>
```

```tsx
// MultiSelect — Controller, the value is string[]
<Controller
  name="cities"
  control={control}
  render={({ field }) => (
    <Field label="Cities">
      <MultiSelect
        options={[
          { value: 'msk', label: 'Moscow' },
          { value: 'spb', label: 'Petersburg' },
        ]}
        name={field.name}
        ref={field.ref}
        value={field.value ?? []}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        clearable
      />
    </Field>
  )}
/>
```

```tsx
// Switch — Controller, the value is a boolean
<Controller
  name="alerts"
  control={control}
  render={({ field }) => (
    <Field orientation="horizontal" label="Alerts">
      <Switch
        name={field.name}
        ref={field.ref}
        checked={field.value}
        onCheckedChange={field.onChange}
        onBlur={field.onBlur}
      />
    </Field>
  )}
/>
```

```tsx
// SegmentedControl — Controller, the value is a string
<Controller
  name="period"
  control={control}
  render={({ field }) => (
    <Field label="Period">
      <SegmentedControl
        items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
        ]}
        name={field.name}
        ref={field.ref}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
      />
    </Field>
  )}
/>
```

```tsx
// Single Slider — Controller, the value is a number
<Controller
  name="volume"
  control={control}
  render={({ field }) => (
    <Field label="Volume">
      <Slider
        name={field.name}
        ref={field.ref}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        min={0}
        max={100}
      />
    </Field>
  )}
/>
```

```tsx
// Range Slider — Controller, the value is a [number, number] pair
<Controller
  name="price"
  control={control}
  render={({ field }) => (
    <Field label="Price">
      <Slider
        name={field.name}
        ref={field.ref}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        min={0}
        max={100}
      />
    </Field>
  )}
/>
```

```tsx
// PinInput — Controller, the value is a string
<Controller
  name="code"
  control={control}
  render={({ field }) => (
    <Field label="Code">
      <PinInput
        name={field.name}
        ref={field.ref}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
      />
    </Field>
  )}
/>
```

```tsx
// CalendarStrip — Controller, the value is a Date
<Controller
  name="day"
  control={control}
  render={({ field }) => (
    <Field label="Day">
      <CalendarStrip date={field.value} onChange={field.onChange} />
    </Field>
  )}
/>
```

```tsx
// Calendar — Controller, the value is a Date | null
<Controller
  name="startDate"
  control={control}
  render={({ field }) => (
    <Field label="Start date">
      <Calendar value={field.value ?? null} onValueChange={field.onChange} />
    </Field>
  )}
/>
```

```tsx
// CalendarRange — Controller, the value is { from, to? } | null
<Controller
  name="stay"
  control={control}
  render={({ field }) => (
    <Field label="Stay dates">
      <CalendarRange value={field.value ?? null} onValueChange={field.onChange} />
    </Field>
  )}
/>
```

`CalendarRange` also takes optional highlight colors: `rangeColor` fills the
endpoint/pending/single-day indicators, `rangeBackground` fills the continuous
band (the middle cells and the half segments on the endpoint cells of a
completed range), and `rangeForeground` colors the selected-range day numbers
(and the default endpoint pin dot). Omitted props keep the default tokens; pair custom
fills with a readable `rangeForeground` — the kit does not compute contrast.

```tsx
// DatePicker — Controller, the value is a Date | null
<Controller
  name="pickup"
  control={control}
  render={({ field }) => (
    <Field label="Pickup date">
      <DatePicker
        name={field.name}
        ref={field.ref}
        value={field.value ?? null}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        before={<IconCalendar aria-hidden="true" />}
      />
    </Field>
  )}
/>
```

```tsx
// DateInput — Controller, the value is a Date | null
<Controller
  name="startDate"
  control={control}
  render={({ field }) => (
    <Field label="Start date">
      <DateInput
        name={field.name}
        ref={field.ref}
        value={field.value ?? null}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        locale="en-US"
        picker
      />
    </Field>
  )}
/>
```

```tsx
// TimeInput — Controller, the value is 'HH:mm' | null
<Controller
  name="startTime"
  control={control}
  render={({ field }) => (
    <Field label="Start time">
      <TimeInput
        name={field.name}
        ref={field.ref}
        value={field.value ?? null}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        picker
        minuteStep={15}
      />
    </Field>
  )}
/>
```

```tsx
// TimePicker — Controller, the value is 'HH:mm' | null
<Controller
  name="startTime"
  control={control}
  render={({ field }) => (
    <Field label="Start time">
      <TimePicker value={field.value ?? null} onValueChange={field.onChange} minuteStep={15} mask="mm-HH" />
    </Field>
  )}
/>
```

`TimePicker` is the inline wheel selector behind `TimeInput`'s `picker`
overlay too: it commits every click, settled scroll row and keyboard move
immediately (no Done/Cancel step), keeps canonical `'HH:mm'` values while
`mask` only reorders the columns and shows its separator, and centers muted
`00` placeholder rows until the first interaction commits `00:00`. A plain
mouse press stays clickable (pointer capture starts only after a 4px drag,
whose ending click is suppressed and settles once). The stationary translucent
`bg-secondary/80` center band marks the selected row, selected row text uses
`text-foreground`, and every option has the contained inset
`focus-visible:ring-ring` focus ring. Scrolling commits on native `scrollend`,
with a feature-detected 150ms quiet fallback only when the element lacks
`onscrollend`.

### Live today, masks, and strip animation

`Calendar`, `CalendarRange`, `DatePicker`, `DateInput` and `CalendarStrip`
default `today` to the live current local day: the today marker moves across
local midnight and when the page regains visibility or focus, and no marker
renders before the client resolves the day (server snapshots stay clean).
Passing a fixed `today` pins the marker and sets up no timers. `DateInput`
accepts `mask="YYYY-MM-DD"`-style entry patterns (`DD`/`MM`/`YYYY` tokens each
once, any order, punctuation/space separators with no ASCII letters or digits; the placeholder is the mask; malformed
masks fall back to the locale pattern), and `TimeInput` accepts the same over
`HH`/`mm` — committed values stay `Date | null` and `'HH:mm' | null`.
`CalendarStrip` takes `animation` (default smooth 360ms `ease-in-out`; `false`
jumps; `{ duration, easing }` configures the glide; retargeting preserves its
current speed; reduced motion jumps).

The optional `before`/`after` slots render decorative adornments inside the trigger padding, mirroring Input, NativeSelect and Select. Keep the icons decorative (`aria-hidden="true"`) and name the control through the `Field` label; the `date-picker-field` wrapper stays mounted when the slots toggle, so the trigger keeps its focus and identity. The DatePicker overlay closes without committing on Escape, outside press, backdrop press, or the optional host back button owned once by the active Sheet/Popover binder (no-op standalone). The working example lives in the Storybook story `Forms/Form` → ReactHookForm. The date and time inputs live in `Forms/DateInput` → Form and `Forms/TimeInput` → Form.
