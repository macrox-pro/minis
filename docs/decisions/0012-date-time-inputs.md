# ADR 0012: DateInput and TimeInput

Status: accepted

Context: The Forms date family shipped `CalendarStrip`, `Calendar`, `CalendarRange`, and the `DatePicker` trigger, but no manual text entry: a form that must type a date (invoices, passports, bookings) had to compose a raw `Input` and parse it by hand, and there was no time entry at all. MUI X ships masked `DateField`/`TimeField` next to its pickers; Gravity UI ships masked date/time inputs beside its calendar. The owner locked the names, the value contracts, the masking rules, and the picker behavior on 2026-12-28 (spec: calendar-inputs, team run R2791CCCB).

Decision:

- Public exports: `DateInput`, `dateInputVariants`, `DateInputProps`; `TimeInput`, `timeInputVariants`, `TimeInputProps`. The time picker is internal to `TimeInput`'s `picker` mode (amended 2026-12-28: it is now the shared public wheel `TimePicker` — see the amendment below) and there is no combined date-time control.
- Value contract per ADR 0009: uncontrolled when `value` is omitted (`value`/`defaultValue`/`onValueChange`). `DateInput` carries `Date | null` (local-midnight days, no time component, no timezone arithmetic) and `TimeInput` carries canonical 24-hour `'HH:mm' | null`. The native input stays the form control: `id`, `ref`, `name`, `disabled`, `aria-*`, `onBlur`, `onFocus` land on it, a native form submits the displayed masked string under `name`, and React Hook Form wires through `Controller`.
- Masking is locale-derived, digits only. `DateInput` derives the segment order and separator from `Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit', calendar: 'gregory', numberingSystem: 'latn' }).formatToParts` (invalid locale falls back to the runtime locale, then to an en-US-style `MM/DD/YYYY`), so the mask always matches what the locale prints. `TimeInput` masks fixed `HH:mm`. Pasted text is stripped to digits; separators auto-insert; partial text never commits; an empty field commits `null`; a complete but invalid or out-of-bounds entry sets `data-invalid`/`aria-invalid` without committing and keeps the text on blur for correction; a controlled `value` change resyncs the text. Strict calendar validation builds days through the shared century-safe `localDate` and round-trips the components (`31/02` is invalid; year `0042` stays year 42). Inclusive `minDate`/`maxDate` and the `isDateDisabled` predicate apply before commit, matching `Calendar`. `TimeInput` normalizes `minuteStep` to an integer 1–60 (default 1); manual typing still accepts any valid `00-59` minute.
- The optional `picker` prop (default `false`) adds a trailing icon button in the field that opens the shared width-based overlay: a `Popover` at or above the `md` width (48rem) and a bottom `Sheet` below it; width is the only adaptive input. The overlay plumbing (id, open state, host back button, focus-on-open and focus return) is the internal composition extracted from `DatePicker`, shared by `DatePicker`, `DateInput`, and `TimeInput` so the overlay/focus/host-back logic exists once. `DateInput`'s picker contains `Calendar` with bounds, pins, day types, locale and today forwarded; choosing a day commits and closes; Escape, outside press, backdrop and the host back button close without committing. `TimeInput`'s picker opens an hour/minute selection panel (amended 2026-12-28: the internal two-column button grid became the shared public wheel `TimePicker` — see the amendment below); selecting a value commits immediately while the overlay stays open for the second column; dismissal keeps committed values.
- Reuse: the field look comes from the shared `fieldBase`/`fieldSizes` controls and `Adorned`/`adornedPad`; the picker overlays reuse `Popover`/`Sheet`, `useMediaQuery`, and the `useHostBackButton` protocol; the picker `Calendar` is the existing component; the mask/parse/format algorithms are pure functions in the internal `src/lib/date-input.ts` and `src/lib/time-input.ts` (not re-exported, may change without a release).

DOM: both components render the native input inside the shared Input wrapper (`span[data-slot="input-field"]`, with `input-before`/`input-after` adornment slots). The native input carries `data-slot="date-input"` or `data-slot="time-input"`; the optional picker button sits in `input-after` as `button[data-slot="date-input-picker"]` or `button[data-slot="time-input-picker"]` with `aria-label`, `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` while open, and `type="button"`. `TimeInput`'s picker reuses the public wheel `TimePicker` (see the amendment below and ADR 0014), so its overlay DOM is `time-picker` with `time-picker-column[data-column=hours|minutes]`, a `time-picker-scroller` role=`listbox` and `time-picker-option` option nodes.

Consequences: the root barrel gains the two components and their recipes/types, `docs/llms.txt` gains the recipes and Forms bullets, and `docs/forms.md` gains the matrix rows and Controller recipes. No new runtime dependencies and no new tokens. The masks cover Gregorian `Y-M-D` entry with Latin digits by design; other calendars or numbering systems stay out of scope. There is no seconds/12-hour mode, no combined picker, and no overlay range picker; those need a new approved spec.

## Amendment (2026-12-28): public TimePicker, configurable masks, live today

The owner approved the calendar refactor (spec: calendar-refactor, team run
RF6BC0C12; decisions in [ADR 0014](0014-calendar-refactor.md)). This amendment
replaces the statements above about the absence of a public `TimePicker` export
and the internal two-column hour/minute button grid.

- **Public wheel `TimePicker`.** The Forms group gains `TimePicker`,
  `timePickerVariants` and `TimePickerProps`: an inline two-column wheel picker
  (hours `00-23`, minutes by `minuteStep`, three visible rows, centered selected
  band, hidden scrollbars, scroll-snap, tap/scroll/wheel/touch, Arrow/Home/End/
  PageUp/PageDown/Enter with per-column roving tab stops) with the ADR 0009
  value contract (`'HH:mm' | null`, `minuteStep`, `mask`, `disabled`,
  controlled/uncontrolled). `TimeInput`'s picker reuses it inside the shared
  width-based `Popover`/`Sheet` overlay with the same commit/stay-open/dismiss
  behavior as before; the old button-grid panel is removed. See ADR 0014 for
  the full interaction contract.
- **Configurable masks.** `DateInput` gains `mask?: string` (`DD`/`MM`/`YYYY`
  tokens, each once, any order) and `TimeInput` gains `mask?: string`
  (`HH`/`mm` tokens, each once, any order); literal separators must contain no
  ASCII letters or digits (empty and varied punctuation/space separators
  allowed), malformed masks fall back to the locale-derived pattern resp.
  `HH:mm`, the placeholder is the mask, and canonical `Date` / `'HH:mm' | null`
  values are unchanged. Both inputs share the pure internal
  `src/lib/token-mask.ts` parser (`parseTokenMask`) for the token grammar.
- **Live today.** The `today` prop defaults to the live current local day
  (midnight/visibility/focus updates, SSR renders no marker); fixed `today`
  keeps working unchanged.

## Update (2026-12-29): overlay-owned host Back and standalone pickers

`DateInput` and `TimeInput` pickers rely on the shared width-based overlay: the active
`Popover` (at/above `md`) or `Sheet` (below `md`) owns host Back through the pure binder
context once per logical overlay ([ADR 0015](0015-optional-unibridge-integration.md),
ADR 0011 update). A separate `useHostBackButton` acquisition or rendered binding is no
longer part of the picker overlay plumbing; closing releases immediately and standalone
renders without `UnibridgeProvider`/`ControlsContext` are safe no-ops. Dismissal by
Escape, outside press, backdrop, and host Back still keeps committed values and returns
focus to the trigger.

## Update (2026-12-31): native TimePicker scroll completion and selection band

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

- Remove the 120 ms `TIME_PICKER_SETTLE_DELAY`. Commit the nearest snapped wheel
  value once from the element's native `scrollend` event. Click and keyboard
  selection continue to commit directly. Add a quiet-period fallback only when
  the running browser does not support element `scrollend`; cancel it on new
  movement, disable and unmount.
- Keep one stationary, decorative translucent band over the centered
  `control-lg` row across both wheels. It is `aria-hidden`, does not receive
  pointer events, and does not animate toward the selected row. The options'
  selected state, keyboard focus and listbox semantics remain authoritative.
- Preserve scroll snap, the two named listboxes, roving tab stops, controlled
  value behavior and reduced-motion behavior. Native inertial scrolling remains
  in the browser's hands; if a host still has compositor latency, document that
  measured residual instead of publishing an intermediate value.

Alternatives rejected: a shorter trailing debounce still delays commitment;
per-frame React state updates add work during momentum and can announce
transient values; a moving highlight duplicates state and adds motion without
improving native wheel settling. Verify actual gesture-to-commit timing,
fallback isolation, interruptions, keyboard behavior and `TimeInput` reuse in a
browser. Evidence: the prior wheel handler imposed a 120 ms trailing timer; the
[Element `scrollend` event](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollend_event)
is the browser completion signal, and the
[Apple Picker guidance](https://developer.apple.com/design/human-interface-guidelines/pickers)
supports a clear stationary selection band.
