# ADR 0019: Select, NativeSelect and MultiSelect split

Status: accepted (2026-12-29); editable create, removal, ref and overlay details are superseded by [ADR 0023](0023-inline-editable-select.md) (2026-12-30)

> ADR 0023 replaces the editable removal-only contract below with an inline input-combobox, explicit Create action, and a separate Manage options mode for custom-option deletion. The non-editable Select/MultiSelect and NativeSelect decisions remain in force.

## Context

`Select` was a single native `<select>` wearing the kit field look. That kept
`register()` and the platform menu, but it could not provide option icons and
descriptions, custom rows, search, editable option removal, a mobile sheet, or
a multiple-value control. The owner decided to split the native select from
custom single and multiple selects and to keep the custom API small and
predictable.

## Decision

### Exports

- `NativeSelect`, `nativeSelectVariants`, `type NativeSelectProps` owns the
  native `<select>` behavior: `register()`, native `ref`, `name`, validation,
  platform menu and `<optgroup>` children.
- `Select`, `selectVariants`, `type SelectProps` is the custom single select.
  Its value is `string | null` (`value`/`defaultValue`/`onValueChange`).
- `MultiSelect`, `multiSelectVariants`, `type MultiSelectProps` is the custom
  multiple select. Its value is `string[]`
  (`value`/`defaultValue`/`onValueChange`).
- `SelectOption` is exported once from the root barrel and shared by both
  custom selects:
  `{ value: string; label: string; icon?: ReactNode; description?: string; disabled?: boolean }`.

### Approved API (no unapproved extras)

Shared: `options`, `value`/`defaultValue`/`onValueChange`, `placeholder`,
`size` (`sm` | `md` | `lg`, default `md`), `before`/`after` input icons,
`disabled`, `name`, `open`/`defaultOpen`/`onOpenChange`, `searchable` (default
`false` on Select, `true` on MultiSelect), `filterOption`, controlled
`searchValue`/`onSearchChange`, `empty`, `renderOption`, one `renderValue`,
`editable` and `onOptionsChange`.

`MultiSelect` adds `clearable`. It renders `Tag`-based chips with a real remove
button per chip and `aria-multiselectable="true"` on the listbox.

There is no `animation` prop, no `max`/limit prop, no `renderTag`, no grouped
options in custom selects, no virtualization and no free-form tag creation.
`NativeSelect` keeps native `<optgroup>` children.

### NativeSelect

`select[data-slot=native-select]` sits inside
`span[data-slot=native-select-field]` with `native-select-before` and
`native-select-after` adornment slots. The select uses `appearance-none` and
the internal `ChevronDownIcon` lives in the trailing slot so the native arrow
and adornments can never overlap. The trailing padding reserves the chevron;
when a caller `after` node is also present the end padding reserves both icons
plus their gap. The native select stays the focusable root: `ref`, `id`, `name`,
`disabled`, `aria-*`, `onFocus` and `onBlur` land on it.

### Shared popup core and presentation

`Select` and `MultiSelect` share one internal popup/listbox/search component
(not exported from a barrel) built on the existing `FieldPopup`,
`useFieldPopup`, `Adorned`, `Field` and private internal icons (ADR 0022). The width is the only
adaptive input: at or above `md` (48rem, including the media fallback when
`matchMedia` is missing) the popup is a non-modal `Popover` anchored
`bottom-start` with a minimum width matching the trigger and bounded height;
below `md` it is a modal bottom `Sheet` with safe-area padding and a focus
trap. The active `Popover` or `Sheet` owns the host Back button once through
the shared overlay binder; the select adds no extra binding. Focus returns to
the trigger on close.

The popup owns:

- optional search `Input` (`data-slot=<slot>-search`) with a leading
  `SearchIcon` (private internal primitive; ADR 0022);
- `div[data-slot=<slot>-listbox][role=listbox][tabindex=-1]` with
  `aria-multiselectable="true"` on MultiSelect;
- option rows `div[data-slot=<slot>-option][role=option]` with `id`,
  `aria-selected` and `aria-disabled`; default content shows the option icon,
  label, description and selected `CheckIcon`;
- `data-slot=<slot>-empty` with `No options` or the `empty` node;
- the editable popup footer was originally planned to host an active-option
  Remove button. That behavior is superseded by the custom-only Manage options
  mode in ADR 0023; this historical renderer description does not apply to the
  current editable path.

Icons never overlap: `Adorned` logical padding reserves the leading slot, the
trailing slot reserves the built-in chevron, and a caller `after` reserves a
second trailing icon. Slot sizing follows `sm`/`md`/`lg` icon tokens. Icon
wrappers are decorative (`aria-hidden`). The trigger is a native
`button[type=button][data-slot=select]` inside `span[data-slot=select-field]`
with `select-before`/`select-after` slots and a built-in trailing chevron. The
value row shows `renderValue(option)`, or the selected option icon and label,
or the raw value fallback, or the muted placeholder. `MultiSelect` uses
`div[data-slot=multi-select-field]` with `multi-select-values`,
`multi-select-chip`, `multi-select-remove`, `multi-select` trigger and
`multi-select-clear`.

### Focus, ARIA and keyboard model

- Closed: focus is on the trigger button. It exposes `aria-haspopup="listbox"`,
  `aria-expanded` and a stable `aria-controls` pointing at the listbox id; the
  trigger keeps the button role (no duplicate `role="combobox"`). `Field`
  supplies the accessible name through the label association and merges
  `aria-describedby`/`aria-invalid`.
- Open, non-searchable: focus moves to the listbox (`tabIndex=-1`). The listbox
  owns `aria-activedescendant`, pointing at the active enabled option id.
  ArrowDown/ArrowUp move with wrap, Home/End move to the bounds, Enter/Space
  selects (single closes; multiple toggles and keeps the popup open), printable
  keys run a 500ms label typeahead without selecting until Enter/Space, and
  Escape closes through the overlay dismissal path.
- Open, searchable: focus moves to the search `Input`, which owns
  `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded="true"`,
  `aria-controls` (the listbox) and `aria-activedescendant`. Typing filters and
  moves the active option to the first enabled match; Arrow/Home/End/Enter/
  Escape/Backspace work from the input. The listbox stays non-focusable. An
  uncontrolled query resets when the popup closes; a controlled query follows
  `searchValue` and closing or Escape never rewrites it. MultiSelect Backspace
  on an empty query removes the last chip.
- Overlay dismissal: desktop `Popover` is non-modal (Tab can leave the popup,
  outside press/Escape close); mobile `Sheet` is modal, traps Tab and closes
  from Escape, backdrop or host Back. Both return focus to the trigger.
- Composite blur: `onBlur`/`onFocus` wire through the trigger props. A single
  `onBlur` fires when focus leaves the whole field-plus-popup composite
  (checked through `focusout` `relatedTarget`); moving focus between the field
  and popup or between popup controls does not fire it. `Field`/react-hook-form
  `field.onBlur` therefore fires once.

### Search and filtering

`filterSelectOptions` returns every option for a blank query and does not call
`filterOption` in that case. Otherwise `filterOption(option, query)` replaces
the default case-insensitive label substring match. The query passed to
`filterOption` is the raw query value. `Select` defaults `searchable` to
`false`; `MultiSelect` defaults it to `true`.

### Previous editable removal proposal (superseded)

The original plan placed a Remove action for the active option outside the
listbox. That interaction was replaced before implementation by the owner-
approved Manage options mode in [ADR 0023](0023-inline-editable-select.md):
only options marked `custom: true` appear there, each with a named Delete
button, and deleting the selected custom option also clears its field value.
The current rules for creation, disabled options, option ownership, focus,
draft state and MultiSelect chip placement are in ADR 0023 and
[`forms.md`](../forms.md).

### Forms contract

`NativeSelect` stays a plain native input and works with `register()` and
native constraint validation.

`Select` and `MultiSelect` are composite controls wired through `Controller`
per ADR 0009. `Controller` maps `value={field.value ?? (multiple ? [] : null)}`,
`onValueChange={field.onChange}`, `name={field.name}`, `ref={field.ref}` (the
trigger button) and `onBlur={field.onBlur}`; `Field` is rendered inside
`render`. `Select` renders one hidden
`input[type=hidden][data-slot=select-value][name]` only when `name` is set,
the control is not disabled and the value is non-null. `MultiSelect` renders
one hidden input per selected value in order, only when `name` is set and the
control is not disabled. Disabled controls omit hidden inputs. Hidden inputs
submit with native `FormData` but provide no constraint validation
(`required`, `pattern` or custom messages): validation rules live on the
`Controller`, and `reset()`/`setError` flow through the controlled
`value`/`aria-invalid`.

### Styling

The new recipes reuse `fieldBase`, `fieldSizes`, `Adorned` logical padding and
the kit tokens (`rounded-control`, `border-border`, `bg-background`,
`bg-surface`, `bg-secondary`, `text-foreground`, `text-muted-foreground`,
`text-primary`, `ring-ring`, `opacity-disabled`, shadow overlay, control
padding/gap/size and icon size tokens). No raw colors, new token category,
`cn build` or direct `tailwind-variants` import is added; utilities stay
literal and Prettier sorts them.

## Out of scope

MultiSelect chip drag reorder, a `max`/limit prop, `renderTag`, grouped options
in custom selects, virtualized huge lists, async loading helpers beyond
controlled search, free-form tags/freeSolo creation, inline option renaming,
custom animation props on selects, new runtime dependencies, platform skins and
haptics.

## Consequences

- Existing native `<Select><option>` call sites move to `NativeSelect`;
  `Select` keeps its published name but now renders the custom single select.
  `selectVariants` remains the `Select` recipe export.
- The two custom selects share one popup core, so focus, keyboard, search and
  removal behavior cannot drift. The date/time picker and select families reuse
  the same width-based `FieldPopup`/`useFieldPopup` plumbing: the wide Popover
  defaults to a 20rem width capped to the viewport, `useFieldPopup` takes a
  caller-supplied `focusSelector`, and the opt-in trigger-width match only
  affects popups that request it.
- Storybook and docs present `NativeSelect`, `Select` and `MultiSelect` as
  separate Forms entries; `docs/forms.md` carries the Controller recipe and
  hidden-input rules.
