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

Changing orientation preserves the mounted control. Horizontal descriptions and errors align with the label. A false or empty error does not mark the control invalid. Input, Select, Textarea, PinInput and Slider keep their adornment wrapper mounted even without icons. Use the control's own ref or data slot when targeting the native element.

Field labels name the group for SegmentedControl, PinInput, CalendarStrip, Calendar, CalendarRange and a range Slider. Clicking the label does not select the first option. A DatePicker trigger is a native button, so its label names the control and clicking the label opens the overlay. Individual radio labels and digit and thumb names stay available.

Set `orientation="horizontal"` for a checkbox, radio or switch with a regular-weight label beside it. Existing forms that relied on automatic placement need to set this prop. Vertical labels default to semibold.

## The rules

1. The focusable native input owns `id`, `ref`, `name`, `disabled`, the `aria-*`
   attributes, `onBlur`, and `onFocus` for simple inputs. Composite controls put the ref and id on the first cell, radio or thumb. Group names belong to the group. PinInput submits through a hidden input and reports blur on leaving the group. CalendarStrip uses the strip ref and day buttons.
2. A control is uncontrolled when its value prop is omitted.
3. `register()` drives the five plain native inputs: Input, Textarea, Select,
   Checkbox, and Radio. The stateful controls keep their visual state inside the
   component (or across inputs `react-hook-form` never sees), so `register()`
   cannot feed them: `defaultValues` and `reset()` are not reflected in the UI
   and `getValues()` diverges from what is rendered. Switch, Slider (single and
   range), SegmentedControl, PinInput, CalendarStrip, Calendar, CalendarRange,
   DatePicker, DateInput, TimeInput, and TimePicker are wired through `Controller`
   with their value-first callback.
4. `Controller` wires `value={field.value}`, the value-first callback as
   `field.onChange`, plus `onBlur={field.onBlur}`, `name={field.name}`,
   `ref={field.ref}`. Place `Field` inside `render` (not around `Controller`):
   `Field` associates its label with the control child, and `Controller`
   forwards nothing it wraps.

## Control matrix

| Control            | Native element                           | `register()` | `Controller`      | Callback payload                                               |
| ------------------ | ---------------------------------------- | ------------ | ----------------- | -------------------------------------------------------------- |
| `Input`            | `input`                                  | yes          | optional          | `onChange` event                                               |
| `Textarea`         | `textarea`                               | yes          | optional          | `onChange` event                                               |
| `Select`           | `select`                                 | yes          | optional          | `onChange` event                                               |
| `Checkbox`         | `input type=checkbox`                    | yes          | optional          | `onChange` event                                               |
| `Radio`            | `input type=radio`                       | yes          | optional          | `onChange` event                                               |
| `Switch`           | hidden `input type=checkbox role=switch` | no           | `onCheckedChange` | `boolean`                                                      |
| `Slider` single    | `input type=range`                       | no           | `onValueChange`   | number through `onValueChange`, event through `onChange`       |
| `Slider` range     | two thumbs sharing `name`                | no           | `onValueChange`   | `[number, number]`                                             |
| `SegmentedControl` | one radio per item under one `name`      | no           | `onValueChange`   | `string`                                                       |
| `PinInput`         | digit cells                              | no           | `onValueChange`   | `string`                                                       |
| `CalendarStrip`    | buttons                                  | no           | `date`/`onChange` | `Date`                                                         |
| `Calendar`         | buttons                                  | no           | `onValueChange`   | `Date` (value accepts `Date \| null`)                          |
| `CalendarRange`    | buttons                                  | no           | `onValueChange`   | `{ from: Date; to?: Date }` (value accepts `null`)             |
| `DatePicker`       | button trigger                           | no           | `onValueChange`   | `Date` (value accepts `Date \| null`; open via `onOpenChange`) |
| `DateInput`        | `input` (optional picker button)         | no           | `onValueChange`   | `Date \| null` (value accepts `Date \| null`)                  |
| `TimeInput`        | `input` (optional picker button)         | no           | `onValueChange`   | `'HH:mm' \| null` (value accepts `'HH:mm' \| null`)            |
| `TimePicker`       | two wheel listbox columns                | no           | `onValueChange`   | `'HH:mm' \| null` (value accepts `'HH:mm' \| null`)            |

Native form submission: `Switch`, `SegmentedControl`, and range `Slider` submit
under one `name` (the range submits two entries). `PinInput` submits through its
hidden input. `DateInput` and `TimeInput` submit their displayed masked string
under `name`; the optional picker button is `type="button"` and never submits.

## Recipes

```tsx
// Input, Textarea, Select, Checkbox, Radio — register() directly
<Input {...register('email')} />
<Textarea {...register('notes')} />
<Select {...register('city')}>…</Select>
<Checkbox {...register('subscribe')} />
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
whose ending click is suppressed and settles once), and the contained inset
focus ring contrasts on both rows: `primary-foreground` on the selected
primary fill, `ring-ring` on unselected options.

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

The optional `before`/`after` slots render decorative adornments inside the trigger padding, mirroring Input and Select. Keep the icons decorative (`aria-hidden="true"`) and name the control through the `Field` label; the `date-picker-field` wrapper stays mounted when the slots toggle, so the trigger keeps its focus and identity. The DatePicker overlay closes without committing on Escape, outside press, backdrop press, or the optional host back button owned once by the active Sheet/Popover binder (no-op standalone). The working example lives in the Storybook story `Forms/Form` → ReactHookForm. The date and time inputs live in `Forms/DateInput` → Form and `Forms/TimeInput` → Form.
