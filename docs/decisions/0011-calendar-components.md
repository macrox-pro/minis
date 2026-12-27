# ADR 0011: Calendar components

Status: accepted

Context: The Forms group shipped one date control, the controlled `CalendarStrip`
horizontal strip. Mini apps need a month-grid selector (bookings, deadlines,
birthdates), a range selector, and a field trigger that presents the grid in an
overlay. VKUI ships separate `Calendar` and `CalendarRange`; MUI X ships
`DateCalendar`, `DatePicker`, and separate range components; DayPicker and shadcn
use one `mode` union. The owner approved the three names, the value contract, the
behavior, the tokens, and the visuals on 2026-12-27 (spec: calendar set, team run
R2AB2D953).

Decision:

- Public exports: `Calendar`, `calendarVariants`, `CalendarProps`; `CalendarRange`,
  `calendarRangeVariants`, `CalendarRangeProps`, `CalendarRangeValue`; `DatePicker`,
  `datePickerVariants`, `DatePickerProps`. One component per job — no `mode` union.
- Value contract per ADR 0009: a control is uncontrolled when its value prop is
  omitted (`value` / `defaultValue` / `onValueChange`); the locked callback names are
  reused and no new callback names are added. `Calendar` and `DatePicker` carry
  `Date | null` (`null` or omitted means no selection) and callbacks emit
  local-midnight `Date`s. `CalendarRange` carries `{ from: Date; to?: Date } | null`,
  normalized so `from <= to`; the first press starts a pending range, the second
  completes it (reversed presses swap), and the next press restarts. `CalendarStrip`
  keeps its published `date`/`onChange` contract unchanged.
- Dates are local calendar days. The shared arithmetic lives in the internal
  `src/lib/calendar-date.ts`: day identity and comparisons use the local Y-M-D
  triple, never timestamp differences (DST safety), and `addMonths` clamps the day
  of month.
- Keyboard and ARIA follow the WAI-ARIA APG date grid: one tab stop, arrows move
  focus (±1 day, ±7 days), Home/End jump to the focused week bounds, PageUp/PageDown
  change the month with the day clamped, Shift+PageUp/PageDown change the year, and
  Enter/Space select the focused day. Disabled days (root `disabled`, inclusive
  `minDate`/`maxDate`, or the `isDateDisabled` predicate) use `aria-disabled` and
  stay focusable but cannot be selected; keyboard movement crosses month boundaries
  and updates the displayed month. `CalendarStrip` keeps its existing arrow-select
  contract.
- The month grid renders exactly the weeks the displayed month spans (4–6); leading
  and trailing cells stay empty and inert, so every rendered day button belongs to
  the displayed month.
- `DatePicker` opens a `Popover` at or above the `md` breakpoint (48rem) and a bottom
  `Sheet` below it; width is the only adaptive input (no platform detection). Pressing
  a day commits and closes; Escape, outside press, backdrop, and the host back button
  close without committing (no Apply/Cancel buttons). The host back acquisition uses
  the existing LIFO `useBackButton` behind an `@unibridge/react` controls-context
  guard and is a no-op without a provider.

Consequences: the root barrel, `docs/llms.txt` (recipe list, Forms section, ADR
list), and `docs/forms.md` gain the new exports and Controller-only recipes. No new
runtime dependencies: the overlays reuse `@floating-ui/react` Popover/Sheet, and the
host back integration reuses `@unibridge/react`. The internal date core is not
re-exported and may change without a release. `CalendarStrip` keeps its public API;
adding bounds to it would need a new approved spec.
