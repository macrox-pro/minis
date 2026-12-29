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

## Update (2026-12-28): calendar family polish

The owner approved a visual and reuse pass over the merged family (team run
R4F2EB039), keeping every public value/selection contract of this ADR unchanged.

- **Range band.** `CalendarRange` no longer fills day buttons: the completed
  multi-day range paints one continuous secondary band on the cell layer
  (an `aria-hidden` span per ranged cell, `data-slot="calendar-range-band"`,
  no border). Endpoint and middle cells contribute half/full band segments,
  interior edges stay square so same-row bands touch seamlessly, and the
  visible segment rounds (`rounded-full`) at the week row's first/last column
  — a range crossing Saturday→Sunday rounds at the row edge and re-opens
  rounded on the next row. Endpoints, a pending start and a single-day range
  render one circular primary indicator each; `data-range`/`data-range-end`
  marks, `aria-selected` and `aria-multiselectable` are unchanged.
- **Day visuals.** `Calendar` and `CalendarRange` share the same day structure:
  an unpainted full-cell hit target button (`absolute inset-0` inside a
  `h-control-lg` cell, a 2px inner gutter) around one circular indicator span
  (`aspect-square w-full max-w-control-md`, capped so the circle plus its 2px
  rings fit inside ~38.6px columns at a 320px Popover and ~39.7px inside the
  Sheet). No `border*` utility remains on day buttons, indicators, cells,
  bands, weekday cells or grid wrappers; selected/today/hover/disabled states
  use fill, opacity and contained rings only, and the focus ring sits on the
  indicator (`group-focus-visible`) with no offset spill. The today ring is
  independent of the selection in both components, including selected range
  days (owner override of the earlier CalendarRange wording).
- **Internal spacing.** Roots keep no outer padding (Popover `p-space-4`, Sheet
  `p-space-5` and callers own the outer spacing); the internal rhythm is root
  `gap-space-3`, grid `gap-y-space-1`, weekday row `h-control-md`, cells
  `h-control-lg`, indicators up to `size-control-md` (40px) at desktop.
- **Reuse.** The duplicated navigation state moved into the internal
  `src/hooks/use-calendar-navigation.ts` hook and the duplicated header markup
  into the internal `calendar-header.tsx` (`IconButton` + `Subheadline`);
  weekday labels render through `Caption` and day numbers through `Text`. No
  new public exports or runtime dependencies.
- **DatePicker adornments.** `DatePickerProps` gains additive `before?: ReactNode`
  and `after?: ReactNode` slots mirroring Input/Select: the wrapper
  `span[data-slot="date-picker-field"]` stays mounted across decoration changes
  (toggling icons never remounts the trigger or moves its focus), slotted
  content renders in `date-picker-before`/`date-picker-after`, and the trigger
  `button[data-slot="date-picker"]` keeps its `ref`, `id`, ARIA links, sizes
  and single field border while `adornedPad` grows its padding on the adorned
  sides. Icons are decorative caller content (`aria-hidden="true"` in docs and
  stories).
- **CalendarStrip ring containment.** The strip scroller gained token padding
  (`p-space-1`) so the outside-painted today ring (2px) and the focus ring plus
  its 2px offset fit inside the scrollport in both `scroll` modes instead of
  being clipped at the content and scroll edges; the API, ring distinction,
  borders, radius and recycling behavior are unchanged.
- **Performance contract.** All new visuals are CSS-only (static spans plus
  pseudo-class states): no JavaScript measurements, observers, per-day effects
  or hover React state; `CalendarGrid` renders only the 4–6 week rows of the
  displayed month with memoized month/key maps; a closed `DatePicker` mounts no
  calendar grid or portal.
- **External references.** The project-wide source index lives in
  [`docs/references.md`](../references.md); calendar research drew on Gravity UI
  (`uikit` and `date-components`), VKUI, MUI X, Ant Design, DayPicker, Vuetify,
  React Aria, WAI-ARIA APG, Telegram Mini Apps and the native picker guides.

## Update (2026-12-28): pins and day types

The owner approved additive decoration props for the month-grid family (spec:
calendar-inputs, team run R2791CCCB). Every existing value, keyboard and ARIA
contract of this ADR stays unchanged.

- **Pins.** `Calendar`, `CalendarRange`, and `DatePicker` gain `pins` and
  `pinTypes` with the `CalendarStrip` contract: `Pin = Date | { date: Date;
type?: string }`, the last entry per local day wins, and a typed color
  resolves `pinTypes[type].color` → `pinTypes.default.color` → the theme. The
  pin dot renders inside the circular day indicator as a
  `Badge type="dot" size="sm"` in a `span[data-slot="<prefix>-pin"]`,
  absolutely positioned under the day number so day-number alignment never
  shifts; day buttons carry `data-pinned="true"`. The default dot turns
  contrast (`primary-foreground`) on primary-filled indicators (Calendar
  selection; range endpoints, pending start and single-day ranges) while
  custom `pinTypes` colors stay. The indexing moved into the internal
  `src/lib/calendar-pins.ts` shared by `CalendarStrip` (public API unchanged).
- **Day types.** `Calendar`, `CalendarRange`, `DatePicker` (and the picker
  inside `DateInput`) gain `dayType?: (date: Date) => string | undefined` and
  `dayTypes?: Record<string, { color?: string; background?: string }>`.
  `.color` tints the day number text and `.background` fills the indicator;
  they are applied as inline styles on the indicator and the day button carries
  `data-day-type="<type>"`. Precedence: primary-filled states keep the primary
  fill and `primary-foreground` text and ignore `dayTypes` entirely; range
  middle days keep the secondary band and take only `.color`; unselected days
  take both; disabled days keep the styles under `opacity-disabled`; the today
  ring stays independent. `dayType` runs once per visible day (≤42 cells); no
  day-type map is added to the kit — weekends/holidays are computed by the
  caller callback. Colors are caller CSS color strings (token values in tests
  and stories); the library never hardcodes hex.
- **Overlay reuse.** The width-based overlay plumbing of `DatePicker` (overlay
  id, `md`-width query, controllable open state, LIFO host back wiring, and the
  double-animation-frame focus on open) moved into the internal
  `use-date-overlay` hook plus a `date-overlay` branch component so the
  `DateInput`/`TimeInput` pickers (ADR 0012) reuse one implementation; the
  `DatePicker` DOM, ARIA links, focus and dismissal contracts are unchanged.

## Update (2026-12-28): CalendarRange highlight colors

The owner approved optional highlight colors for `CalendarRange` only (spec:
calendar-range-colors, team run RE0B65121). The props are additive fields on
the existing `CalendarRangeProps`; `Calendar`, `DatePicker`, and `DateInput`
keep no range-color customization, and no new tokens, exports, or dependencies
are added.

- **Props.** `rangeColor?: string` fills the indicator of the filled range
  states (endpoints, single-day ranges, pending starts) and defaults to the
  `primary` token; `rangeBackground?: string` fills the continuous range band —
  the middle cells and the half-band segments on the endpoint cells of a
  completed range — and defaults to the secondary background token; `rangeForeground?: string`
  colors the day numbers on the selected range and defaults to
  `primary-foreground` on filled states and the day-type/`foreground`
  resolution on middle days. Any CSS color or `var()` string is accepted, the
  same ergonomics as `pinTypes`/`dayTypes`.
- **Defaults and precedence.** Omitted props render exactly the previous
  output: inline styles apply only for provided props, so the recipe classes
  and tokens stay untouched by default. Filled states take `rangeColor` as the
  indicator background and `rangeForeground` over `primary-foreground`;
  `dayTypes` remains ignored on filled endpoints. The band — middle cells
  and endpoint half segments alike — takes `rangeBackground` when provided,
  and middle days resolve the day-number color as
  `rangeForeground` → `dayTypes[type].color` → `text-foreground`; a day type's
  `.background` still never beats the band; disabled middle days keep
  `opacity-disabled`. Today ring, focus ring, hover, disabled opacity,
  `data-range` marks and all selection/keyboard/ARIA behavior are unchanged.
- **Pins.** The default contrast pin dot on a filled endpoint uses
  `rangeForeground` when provided, else `primary-foreground`; a custom
  `pinTypes` color still wins. Off-range pins are unaffected.
- **Caller contrast.** There is no automatic contrast computation: the caller
  pairs custom fills with a readable `rangeForeground` (documented in the
  JSDoc, `docs/llms.txt`, `docs/forms.md`, and the `CustomHighlight` story).
- **Single source of truth.** The precedence lives in the pure
  `rangeHighlightStyles` helper in `src/lib/calendar-pins.ts` (unit-tested),
  `CalendarGrid` accepts an optional `bandStyle` on the band span only, and
  the colors resolve once per rendered day (≤42) with no new hooks, effects,
  observers, or state.

## Update (2026-12-28): live today and strip animation

The owner approved the calendar refactor (spec: calendar-refactor, team run
RF6BC0C12; decisions in [ADR 0014](0014-calendar-refactor.md)). Every value,
keyboard and ARIA contract above stays unchanged.

- **Live today.** The `today` prop of `Calendar`, `CalendarRange`, `DatePicker`,
  `DateInput` and `CalendarStrip` now defaults to the _live_ current local day
  instead of a mount-time snapshot: it moves across local midnight and when the
  page regains visibility or focus. The implementation is the internal
  `src/hooks/use-today.ts` (one refcounted midnight timer + visibility/focus
  listeners per page; DST-safe scheduling; fixed `today` subscribes to nothing).
  The server/hydration snapshot is `null` — no today marker and no fabricated
  date render server-side; with no selection the grids seed the documented
  `2000-01` fallback month and follow the resolved today once on the client.
- **CalendarStrip animation.** `CalendarStrip` gains additive
  `animation?: boolean | { duration?: number; easing?: string }`. Its original
  default was 300ms `ease-out`; the 2026-12-28 refinement in [ADR 0014](0014-calendar-refactor.md)
  sets the current default to 360ms `ease-in-out` and preserves the running
  glide's position and velocity when a new target arrives. `false` is instant;
  configured duration/easing, `0` duration instant, invalid easing/duration
  falls back to the current default; reduced motion including a mid-flight
  switch, initial mount, the recycle restore and `scroll={false}` stay instant;
  user pointer/touch/wheel cancels. The pure interpolation/easing helpers live
  in the internal `src/lib/scroll-animation.ts`.

## Update (2026-12-29): overlay-owned host Back

The generic overlay surfaces now own host Back acquisition through the pure binder
context ([ADR 0015](0015-optional-unibridge-integration.md)): `DialogSurface` covers
`Modal`, `Sheet`, and `ActionSheet`, and click-mode `FloatingSurface` covers
`Popover`. `useDateOverlay` and the `DatePicker`/`DateOverlay` family no longer
acquire or render a separate binding; the active `Sheet` below `md` or `Popover` at or
above `md` acquires host Back once per logical overlay, releases immediately when the
overlay closes (including during exit presence) or unmounts, and returns focus to the
trigger. Standalone overlays without `/unibridge` remain safe no-ops; `Tooltip` and
`Snackbar` never acquire host Back. The earlier 2026-12-28 host-back plumbing
description above is historical.
