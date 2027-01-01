import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps } from 'react'
import { useId, useMemo } from 'react'

import { useCalendarNavigation } from '../../hooks/use-calendar-navigation'
import { useToday } from '../../hooks/use-today'
import {
  addMonths,
  compareDay,
  dayKey,
  formatMonthYear,
  isSameDay,
  localDate,
  resolveWeekStartsOn,
  startOfDay,
  startOfMonth,
} from '../../lib/calendar-date'
import { buildPinIndex, dayTypeIndicatorStyle, pinColor, type DayTypeStyle, type Pin } from '../../lib/calendar-pins'
import { useControllableState } from '../../lib/controllable-state'
import { defineVariants, tv } from '../../lib/cn'
import { CalendarGrid } from './calendar-grid'
import type { CalendarDayState } from './calendar-grid'
import { CalendarHeader } from './calendar-header'
import { useFieldControl, useFieldGroup } from './field-context'

/**
 * The day visuals of the Forms calendar family: an unpainted full-cell hit
 * target and one circular indicator span as the only painted day shape. Cells
 * and bands carry no borders; today/focus rings sit on the indicator and stay
 * inside the padded cell. The today ring is independent of the selection.
 */
const calendarRecipe = defineVariants({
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
  },
  variants: {
    selected: {
      true: { indicator: 'bg-primary text-primary-foreground' },
      false: { indicator: 'group-hover:bg-secondary' },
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
  defaultVariants: { selected: false, today: false, disabled: false },
})

const calendarVariants = tv(calendarRecipe)

/**
 * The documented server/hydration view month when there is neither a
 * selection nor a resolved live today: a fixed deterministic month so the
 * grid renders identically on the server and the client, then follows the
 * resolved today (see `use-calendar-navigation`).
 */
const fallbackViewMonth = localDate(2000, 0, 1)

/** Selector of the single-date calendar's roving day tab stop. */
const calendarFocusSelector = '[data-slot="calendar-day"][tabindex="0"]'

/**
 * The month-grid single-date selector of the Forms group: one displayed month
 * with one selected day. `value` omitted keeps the selection uncontrolled;
 * disabled days stay focusable but cannot be selected. The keyboard model is
 * the APG date grid — arrows move focus, Home/End and PageUp/PageDown jump,
 * Enter/Space select — while `CalendarStrip` keeps its own arrow-select
 * contract.
 */
type CalendarProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** The selected local day, or `null` for no selection. */
  value?: Date | null
  /** Initial selection when uncontrolled. */
  defaultValue?: Date | null
  /** Called with the local-midnight day when the selection commits. */
  onValueChange?: (date: Date) => void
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
  /** Extra disabled days; bounds apply first. */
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
  /** Per-type day coloring: `color` tints the day number, `background` fills the indicator. */
  dayTypes?: Record<string, DayTypeStyle>
}

function Calendar(controlProps: CalendarProps) {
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
    className,
    ref,
    onKeyDown,
    onBlur,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const titleId = useId()
  const todayDate = useToday(today)
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue: defaultValue == null ? null : startOfDay(defaultValue),
    // The component only commits concrete days; the caller clears through `value`.
    onChange: (date) => {
      if (date != null) onValueChange?.(date)
    },
  })
  const resolvedWeekStart = resolveWeekStartsOn(locale, weekStartsOn)

  const isDayDisabled = (day: Date): boolean =>
    disabled ||
    (minDate != null && compareDay(day, minDate) < 0) ||
    (maxDate != null && compareDay(day, maxDate) > 0) ||
    (isDateDisabled?.(day) ?? false)

  const nav = useCalendarNavigation({
    slotPrefix: 'calendar',
    weekStartsOn: resolvedWeekStart,
    anchorKey: selected == null ? null : dayKey(selected),
    todayKey: todayDate == null ? null : dayKey(todayDate),
    todayMonth: todayDate == null ? null : startOfMonth(todayDate),
    initialMonth: startOfMonth(selected ?? todayDate ?? fallbackViewMonth),
    valueMonth: value == null ? null : startOfMonth(value),
    isDayDisabled,
    onKeyDown,
  })

  function select(day: Date) {
    if (isDayDisabled(day)) return
    setSelected(startOfDay(day))
  }

  const pinsByDay = useMemo(() => buildPinIndex(pins), [pins])

  const dayState = (day: Date): CalendarDayState => {
    const isSelected = selected != null && isSameDay(day, selected)
    const isToday = todayDate != null && isSameDay(day, todayDate)
    const isDisabled = isDayDisabled(day)
    // The selected indicator keeps the primary fill; day types decorate the
    // rest, and disabled typed days keep their colors under `opacity-disabled`.
    const typeName = dayType?.(day)
    const typedStyle = typeName != null ? dayTypes?.[typeName] : undefined
    const pinDot = pinsByDay.get(dayKey(day))
    const dotColor = pinDot == null ? undefined : pinColor(pinTypes, pinDot)
    const slots = calendarVariants({ selected: isSelected, today: isToday, disabled: isDisabled })
    return {
      selected: isSelected,
      today: isToday,
      disabled: isDisabled,
      className: slots.day(),
      indicatorClassName: slots.indicator(),
      indicatorStyle: dayTypeIndicatorStyle(typedStyle, isSelected, false),
      pin: pinDot == null ? undefined : { color: dotColor, contrast: isSelected && dotColor == null },
      dayTypeName: typeName,
    }
  }

  const slots = calendarVariants()

  return (
    <div
      ref={useMergeRefs([nav.rootRef, ref])}
      data-slot="calendar"
      data-disabled={disabled || undefined}
      className={slots.base({ className })}
      {...props}
      role={props.role ?? (labelledBy || props['aria-label'] ? 'group' : undefined)}
      aria-labelledby={labelledBy}
      onKeyDown={nav.handleKeyDown}
      onBlur={onBlur}
    >
      <CalendarHeader
        slotPrefix="calendar"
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
        slotPrefix="calendar"
        titleId={titleId}
        tabStopKey={nav.tabStopKey}
        dayState={dayState}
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

export { Calendar, calendarFocusSelector, calendarVariants }
export type { CalendarProps }
