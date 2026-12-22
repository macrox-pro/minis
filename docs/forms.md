# Forms compatibility

`@macrox-pro/minis` has no form-library dependency. Every form control follows one
contract (ADR 0009) so both `react-hook-form` `register()` and `Controller` work
without adapters.

## The rules

1. The focusable native input owns `id`, `ref`, `name`, `disabled`, the `aria-*`
   attributes, `onBlur`, and `onFocus`. On composite controls these land on the
   first cell, first radio, or first thumb.
2. A control is uncontrolled when its value prop is omitted.
3. Value-first callbacks stay locked: `onValueChange` (Slider, SegmentedControl,
   PinInput), `onCheckedChange` (Switch), `onOpenChange` (overlays),
   `onPageChange` (Pagination), `onCurrentChange` (Steps), and CalendarStrip
   `date`/`onChange`.
4. `Controller` wires `value={field.value}`, the value-first callback as
   `field.onChange`, plus `onBlur={field.onBlur}`, `name={field.name}`,
   `ref={field.ref}`.

## Control matrix

| Control            | Native element                           | `register()` | `Controller`      | Callback payload                                         |
| ------------------ | ---------------------------------------- | ------------ | ----------------- | -------------------------------------------------------- |
| `Input`            | `input`                                  | yes          | optional          | `onChange` event                                         |
| `Textarea`         | `textarea`                               | yes          | optional          | `onChange` event                                         |
| `Select`           | `select`                                 | yes          | optional          | `onChange` event                                         |
| `Checkbox`         | `input type=checkbox`                    | yes          | optional          | `onChange` event                                         |
| `Radio`            | `input type=radio`                       | yes          | optional          | `onChange` event                                         |
| `Switch`           | hidden `input type=checkbox role=switch` | yes          | `onCheckedChange` | `boolean`                                                |
| `Slider` single    | `input type=range`                       | yes          | optional          | number through `onValueChange`, event through `onChange` |
| `Slider` range     | two thumbs sharing `name`                | no           | `onValueChange`   | `[number, number]`                                       |
| `SegmentedControl` | one radio per item under one `name`      | yes          | `onValueChange`   | `string`                                                 |
| `PinInput`         | digit cells                              | no           | `onValueChange`   | `string`                                                 |
| `CalendarStrip`    | buttons                                  | no           | `date`/`onChange` | `Date`                                                   |

Native form submission: `Switch`, `SegmentedControl`, and range `Slider` submit
under one `name` (the range submits two entries). `PinInput` submits through its
hidden input.

## Recipes

```tsx
// Input, Textarea, Select, Checkbox, Radio — register() directly
<Input {...register('email')} />
<Textarea {...register('notes')} />
<Select {...register('city')}>…</Select>
<Checkbox {...register('subscribe')}>Subscribe</Checkbox>
```

```tsx
// Switch — register() through the hidden native checkbox
<Switch {...register('alerts')}>Alerts</Switch>
```

```tsx
// SegmentedControl — one radio group under name
<SegmentedControl
  items={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
  ]}
  {...register('period')}
/>
```

```tsx
// Single Slider — native range input, register() directly
<Slider {...register('volume')} min={0} max={100} />
```

```tsx
// Range Slider — Controller, the value is a [number, number] pair
<Controller
  name="price"
  control={control}
  render={({ field }) => (
    <Slider
      name={field.name}
      ref={field.ref}
      value={field.value}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
      min={0}
      max={100}
    />
  )}
/>
```

```tsx
// PinInput — Controller, the value is a string
<Controller
  name="code"
  control={control}
  render={({ field }) => (
    <PinInput
      name={field.name}
      ref={field.ref}
      value={field.value}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
    />
  )}
/>
```

```tsx
// CalendarStrip — Controller, the value is a Date
<Controller
  name="day"
  control={control}
  render={({ field }) => <CalendarStrip date={field.value} onChange={field.onChange} />}
/>
```

The working example lives in the Storybook story `Forms/Form` → ReactHookForm.
