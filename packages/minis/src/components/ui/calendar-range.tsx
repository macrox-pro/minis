import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps } from 'react'
import { useId, useMemo } from 'react'

import { useCalendarNavigation } from '../../hooks/use-calendar-navigation'
import { useToday } from '../../hooks/use-today'
import {
  addDays,
  addMonths,
  compareDay,
  dayKey,
  formatMonthYear,
  isSameDay,
  isWithinDay,
  localDate,
  resolveWeekStartsOn,
  startOfDay,
  startOfMonth,
  type Weekday,
} from '../../lib/calendar-date'
import { buildPinIndex, pinColor, rangeHighlightStyles, type DayTypeStyle, type Pin } from '../../lib/calendar-pins'
import { useControllableState } from '../../lib/controllable-state'
import { defineVariants, tv } from '../../lib/cn'
import { CalendarGrid } from './calendar-grid'
import type { CalendarDayState } from './calendar-grid'
import { CalendarHeader } from './calendar-header'
import { useFieldControl, useFieldGroup } from './field-context'

type CalendarRangeValue = { from: Date; to?: Date }

type RangeRole = 'start' | 'end' | 'middle' | 'none'

function normalizeRange(value: CalendarRangeValue | null | undefined): CalendarRangeValue | null {
  if (value == null) return null
  const from = startOfDay(value.from)
  if (value.to == null) return { from }
  const to = startOfDay(value.to)
  if (compareDay(to, from) < 0) return { from: to, to: from }
  return { from, to }
}

/**
 * Row-local rounding for the range band. A band half only rounds where its
 * visible segment ends inside the week row: the interior edges stay square so
 * bands of adjacent cells touch seamlessly, and a segment that reaches the
 * row's first/last weekday column rounds there even when the range continues
 * on the next row. The inner half-edges of the endpoint cells stop at the cell
 * center under the circular indicator and never round.
 */
function bandCaps(
  day: Date,
  role: RangeRole,
  from: Date,
  to: Date,
  weekStartsOn: Weekday,
): { left: boolean; right: boolean } {
  const column = (day.getDay() - weekStartsOn + 7) % 7
  const previousInRange = isWithinDay(addDays(day, -1), from, to)
  const nextInRange = isWithinDay(addDays(day, 1), from, to)
  return {
    left: (role === 'end' || role === 'middle') && (!previousInRange || column === 0),
    right: (role === 'start' || role === 'middle') && (!nextInRange || column === 6),
  }
}

/**
 * The day visuals share the Calendar contract: an unpainted full-cell hit
 * target, one circular indicator span and no borders. The range band is a
 * separate `aria-hidden` span painted edge-to-edge on the cell layer behind
 * the button; the today ring stays independent of the range role.
 */
const calendarRangeRecipe = defineVariants({
  slots: {
    base: 'flex w-full min-w-0 flex-col gap-space-3',
    header: 'flex w-full items-center justify-between gap-space-2',
    title: 'text-center text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-foreground',
    grid: 'flex w-full min-w-0 flex-col gap-y-space-1',
    weekdays: 'grid grid-cols-7',
    weekday: 'flex h-control-md items-center justify-center text-muted-foreground',
    row: 'grid grid-cols-7',
    cell: 'relative flex h-control-lg min-w-0 items-center justify-center',
    day: 'group absolute inset-0 z-10 flex items-center justify-center p-0.5 focus-visible:outline-none',
    indicator:
      'relative flex aspect-square w-full max-w-control-md items-center justify-center rounded-full text-foreground group-focus-visible:ring-2 group-focus-visible:ring-ring',
    band: 'pointer-events-none absolute inset-y-1 bg-secondary',
  },
  variants: {
    range: {
      start: { indicator: 'bg-primary text-primary-foreground' },
      end: { indicator: 'bg-primary text-primary-foreground' },
      middle: {},
      none: { indicator: 'text-foreground group-hover:bg-secondary' },
    },
    bandRange: {
      start: { band: 'right-0 left-1/2' },
      end: { band: 'right-1/2 left-0' },
      middle: { band: 'inset-x-0' },
      none: {},
    },
    bandCapLeft: {
      true: { band: 'rounded-l-full' },
      false: {},
    },
    bandCapRight: {
      true: { band: 'rounded-r-full' },
      false: {},
    },
    today: {
      true: { indicator: 'ring-2 ring-ring' },
      false: {},
    },
    disabled: {
      true: { indicator: 'opacity-disabled group-hover:bg-transparent' },
      false: {},
    },
  },
  defaultVariants: {
    range: 'none',
    bandRange: 'none',
    bandCapLeft: false,
    bandCapRight: false,
    today: false,
    disabled: false,
  },
})

const calendarRangeVariants = tv(calendarRangeRecipe)

/**
 * The documented server/hydration view month when there is neither a
 * selection nor a resolved live today: a fixed deterministic month so the
 * grid renders identically on the server and the client, then follows the
 * resolved today (see `use-calendar-navigation`).
 */
const fallbackViewMonth = localDate(2000, 0, 1)

/**
 * The month-grid range selector of the Forms group: one displayed month where
 * the first press starts a pending `{ from }`, the second completes
 * `{ from, to }` with the endpoints ordered, and the next press restarts. The
 * value is `{ from, to? }` (uncontrolled when `value` is omitted); bounds,
 * predicate, locale, roving keyboard, focusable disabled days and Field wiring
 * match `Calendar`.
 */
type CalendarRangeProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** The selected range, or `null` for no selection. */
  value?: CalendarRangeValue | null
  /** Initial range when uncontrolled. */
  defaultValue?: CalendarRangeValue | null
  /** Called with the normalized local-midnight range when it changes. */
  onValueChange?: (value: CalendarRangeValue) => void
  /** BCP 47 locale for the labels and the derived first day of the week. */
  locale?: string
  /** Accessible name of the previous-month navigation button. */
  previousMonthLabel?: string
  /** Accessible name of the next-month navigation button. */
  nextMonthLabel?: string
  /** First day of the week; derived from the locale when omitted. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Inclusive lower bound. */
  minDate?: Date
  /** Inclusive upper bound. */
  maxDate?: Date
  /** Extra disabled days; bounds apply first. Disabled days cannot be endpoints. */
  isDateDisabled?: (date: Date) => boolean
  /** The day that renders the today marker; defaults to the live current local day. */
  today?: Date
  /** Disables navigation and makes every day unselectable. */
  disabled?: boolean
  /** One pin per local day. The last entry for a day wins. */
  pins?: Pin | readonly Pin[]
  /** Custom dot colors. Missing types fall back to default, then the kit color. */
  pinTypes?: Record<string, { color: string }>
  /** The day type name used to look up `dayTypes`; `undefined` leaves the day untyped. */
  dayType?: (date: Date) => string | undefined
  /** Per-type day coloring; the range middle takes only `color`. */
  dayTypes?: Record<string, DayTypeStyle>
  /**
   * Indicator background of the filled range states (endpoints, single-day
   * ranges, pending starts). Defaults to the `primary` token. Pair it with a
   * readable `rangeForeground`; the contrast is the caller's responsibility.
   */
  rangeColor?: string
  /**
   * Background of the continuous range band: the middle cells and the
   * half-band segments on the endpoint cells of a completed range. Defaults
   * to the secondary background token.
   */
  rangeBackground?: string
  /** Day-number color on the selected range (filled states and middle days). */
  rangeForeground?: string
}

function CalendarRange(controlProps: CalendarRangeProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    locale,
    previousMonthLabel,
    nextMonthLabel,
    weekStartsOn,
    minDate,
    maxDate,
    isDateDisabled,
    today,
    disabled = false,
    pins,
    pinTypes,
    dayType,
    dayTypes,
    rangeColor,
    rangeBackground,
    rangeForeground,
    className,
    ref,
    onKeyDown,
    onBlur,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const titleId = useId()
  const todayDate = useToday(today)
  const normalizedValue = value === undefined ? undefined : normalizeRange(value)
  const [selected, setSelected] = useControllableState<CalendarRangeValue | null>({
    value: normalizedValue,
    defaultValue: normalizeRange(defaultValue),
    // The component only emits concrete ranges; the caller clears through `value`.
    onChange: (range) => {
      if (range != null) onValueChange?.(range)
    },
  })
  const resolvedWeekStart = resolveWeekStartsOn(locale, weekStartsOn)

  const isDayDisabled = (day: Date): boolean =>
    disabled ||
    (minDate != null && compareDay(day, minDate) < 0) ||
    (maxDate != null && compareDay(day, maxDate) > 0) ||
    (isDateDisabled?.(day) ?? false)

  const nav = useCalendarNavigation({
    slotPrefix: 'calendar-range',
    weekStartsOn: resolvedWeekStart,
    anchorKey: selected == null ? null : dayKey(selected.from),
    todayKey: todayDate == null ? null : dayKey(todayDate),
    todayMonth: todayDate == null ? null : startOfMonth(todayDate),
    initialMonth: startOfMonth(selected?.from ?? todayDate ?? fallbackViewMonth),
    valueMonth: normalizedValue?.from == null ? null : startOfMonth(normalizedValue.from),
    isDayDisabled,
    onKeyDown,
  })

  function rangeRole(day: Date): RangeRole {
    if (selected == null) return 'none'
    const from = selected.from
    if (selected.to == null) return isSameDay(day, from) ? 'start' : 'none'
    if (isSameDay(day, from)) return 'start'
    if (isSameDay(day, selected.to)) return 'end'
    return isWithinDay(day, from, selected.to) ? 'middle' : 'none'
  }

  function select(day: Date) {
    if (isDayDisabled(day)) return
    const picked = startOfDay(day)
    if (selected == null) {
      setSelected({ from: picked })
    } else if (selected.to == null) {
      const start = startOfDay(selected.from)
      if (compareDay(picked, start) < 0) setSelected({ from: picked, to: start })
      else setSelected({ from: start, to: picked })
    } else {
      setSelected({ from: picked })
    }
  }

  const pinsByDay = useMemo(() => buildPinIndex(pins), [pins])

  const dayState = (day: Date): CalendarDayState => {
    const range = rangeRole(day)
    const isToday = todayDate != null && isSameDay(day, todayDate)
    const isDisabled = isDayDisabled(day)
    // Only a complete multi-day range paints the band; a pending start and a
    // single-day range render the circular indicator alone.
    const banded = selected != null && selected.to != null && !isSameDay(selected.from, selected.to) && range !== 'none'
    const caps =
      banded && selected.to != null
        ? bandCaps(day, range, selected.from, selected.to, resolvedWeekStart)
        : { left: false, right: false }
    // Primary-filled endpoints (including the pending start and the single-day
    // range) ignore day types; middle days keep the band and resolve their
    // text color from the range foreground, then the day type; unselected
    // days take the day-type colors, dimmed by `opacity-disabled`.
    const typeName = dayType?.(day)
    const typedStyle = typeName != null ? dayTypes?.[typeName] : undefined
    const filled = range === 'start' || range === 'end'
    const highlight = rangeHighlightStyles(
      filled ? 'filled' : range,
      { rangeColor, rangeBackground, rangeForeground },
      typedStyle,
    )
    const pinDot = pinsByDay.get(dayKey(day))
    // A filled endpoint's default contrast dot follows the range foreground
    // when provided; a custom `pinTypes` color still wins.
    const dotColor = pinDot == null ? undefined : (pinColor(pinTypes, pinDot) ?? (filled ? rangeForeground : undefined))
    const slots = calendarRangeVariants({
      range,
      bandRange: banded ? range : 'none',
      bandCapLeft: caps.left,
      bandCapRight: caps.right,
      today: isToday,
      disabled: isDisabled,
    })
    return {
      selected: range !== 'none',
      today: isToday,
      disabled: isDisabled,
      className: slots.day(),
      indicatorClassName: slots.indicator(),
      bandClassName: banded ? slots.band() : undefined,
      bandStyle: banded ? highlight.band : undefined,
      indicatorStyle: highlight.indicator,
      pin: pinDot == null ? undefined : { color: dotColor, contrast: filled && dotColor == null },
      dayTypeName: typeName,
    }
  }

  const dayData = (day: Date): Record<string, string | undefined> => {
    const range = rangeRole(day)
    if (range === 'none') return {}
    if (selected?.to != null && isSameDay(selected.from, selected.to)) {
      return { 'data-range': 'start', 'data-range-end': 'true' }
    }
    return { 'data-range': range }
  }

  const slots = calendarRangeVariants()

  return (
    <div
      ref={useMergeRefs([nav.rootRef, ref])}
      data-slot="calendar-range"
      data-disabled={disabled || undefined}
      className={slots.base({ className })}
      {...props}
      role={props.role ?? (labelledBy || props['aria-label'] ? 'group' : undefined)}
      aria-labelledby={labelledBy}
      onKeyDown={nav.handleKeyDown}
      onBlur={onBlur}
    >
      <CalendarHeader
        slotPrefix="calendar-range"
        titleId={titleId}
        title={formatMonthYear(nav.viewDate, locale)}
        disabled={disabled}
        previousMonthLabel={previousMonthLabel}
        nextMonthLabel={nextMonthLabel}
        headerClassName={slots.header()}
        titleClassName={slots.title()}
        onPrevious={() => nav.setViewDate(addMonths(nav.viewDate, -1))}
        onNext={() => nav.setViewDate(addMonths(nav.viewDate, 1))}
      />
      <CalendarGrid
        viewDate={nav.viewDate}
        weekStartsOn={resolvedWeekStart}
        locale={locale}
        slotPrefix="calendar-range"
        titleId={titleId}
        tabStopKey={nav.tabStopKey}
        multiselectable
        dayState={dayState}
        dayData={dayData}
        onSelect={select}
        onDayFocus={nav.handleDayFocus}
        gridClassName={slots.grid()}
        weekdaysClassName={slots.weekdays()}
        weekdayClassName={slots.weekday()}
        rowClassName={slots.row()}
        cellClassName={slots.cell()}
      />
    </div>
  )
}

export { CalendarRange, calendarRangeVariants }
export type { CalendarRangeProps, CalendarRangeValue }
