import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent } from 'react'
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import {
  addDays,
  addMonths,
  buildMonthGrid,
  compareDay,
  dayKey,
  formatMonthYear,
  isSameDay,
  isWithinDay,
  resolveWeekStartsOn,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from '../../lib/calendar-date'
import { useControllableState } from '../../lib/controllable-state'
import { defineVariants, tv } from '../../lib/cn'
import { CalendarGrid } from './calendar-grid'
import type { CalendarDayState } from './calendar-grid'
import { useFieldControl, useFieldGroup } from './field-context'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'
import { IconButton } from './icon-button'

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

const calendarRangeRecipe = defineVariants({
  slots: {
    base: 'flex w-full min-w-0 flex-col gap-space-2',
    header: 'flex w-full items-center justify-between gap-space-2',
    title: 'text-center text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-foreground',
    grid: 'flex w-full min-w-0 flex-col',
    weekdays: 'grid grid-cols-7',
    weekday:
      'flex h-control-sm items-center justify-center text-size-caption-1 leading-caption-1 font-weight-3 text-muted-foreground',
    row: 'grid grid-cols-7',
    cell: 'flex min-w-0 items-center justify-center',
    day: 'inline-flex h-control-lg w-full min-w-0 items-center justify-center rounded-control border border-transparent text-size-body leading-text font-weight-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  },
  variants: {
    range: {
      start: { day: 'bg-primary text-primary-foreground' },
      end: { day: 'bg-primary text-primary-foreground' },
      middle: { day: 'bg-secondary text-foreground' },
      none: { day: 'text-foreground hover:bg-secondary' },
    },
    today: {
      true: { day: 'ring-2 ring-ring' },
      false: {},
    },
    disabled: {
      true: { day: 'opacity-disabled hover:bg-transparent' },
      false: {},
    },
  },
  defaultVariants: { range: 'none', today: false, disabled: false },
})

const calendarRangeVariants = tv(calendarRangeRecipe)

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
  /** First day of the week; derived from the locale when omitted. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Inclusive lower bound. */
  minDate?: Date
  /** Inclusive upper bound. */
  maxDate?: Date
  /** Extra disabled days; bounds apply first. Disabled days cannot be endpoints. */
  isDateDisabled?: (date: Date) => boolean
  /** The day that renders the today marker; defaults to the current date. */
  today?: Date
  /** Disables navigation and makes every day unselectable. */
  disabled?: boolean
}

function CalendarRange(controlProps: CalendarRangeProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    locale,
    weekStartsOn,
    minDate,
    maxDate,
    isDateDisabled,
    today,
    disabled = false,
    className,
    ref,
    onKeyDown,
    onBlur,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const titleId = useId()
  const [fallbackToday] = useState(() => new Date())
  const todayDate = startOfDay(today ?? fallbackToday)
  const normalizedValue = value === undefined ? undefined : normalizeRange(value)
  const [selected, setSelected] = useControllableState<CalendarRangeValue | null>({
    value: normalizedValue,
    defaultValue: normalizeRange(defaultValue),
    // The component only emits concrete ranges; the caller clears through `value`.
    onChange: (range) => {
      if (range != null) onValueChange?.(range)
    },
  })
  const [viewDate, setViewDate] = useState(() => startOfMonth(selected?.from ?? todayDate))
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const pendingFocusRef = useRef<string | null>(null)
  const resolvedWeekStart = resolveWeekStartsOn(locale, weekStartsOn)

  // A controlled range starting in another month moves the displayed month
  // during render so the caller's update lands in one pass.
  const valueMonth = normalizedValue?.from == null ? null : startOfMonth(normalizedValue.from)
  const valueMonthKey = valueMonth == null ? null : dayKey(valueMonth)
  const [lastValueMonthKey, setLastValueMonthKey] = useState<string | null>(valueMonthKey)
  if (valueMonthKey !== lastValueMonthKey) {
    setLastValueMonthKey(valueMonthKey)
    if (valueMonth != null) setViewDate(valueMonth)
  }

  const isDayDisabled = (day: Date): boolean =>
    disabled ||
    (minDate != null && compareDay(day, minDate) < 0) ||
    (maxDate != null && compareDay(day, maxDate) > 0) ||
    (isDateDisabled?.(day) ?? false)

  const monthDays = useMemo(() => buildMonthGrid(viewDate, resolvedWeekStart), [viewDate, resolvedWeekStart])
  const keyDays = useMemo(() => {
    const days = new Map<string, Date>()
    for (const row of monthDays) {
      for (const day of row) {
        if (day != null) days.set(dayKey(day), day)
      }
    }
    return days
  }, [monthDays])

  const fromKey = selected == null ? null : dayKey(selected.from)
  const todayKey = dayKey(todayDate)
  // Tab stop: the focused day, else the range start, else today, else the
  // first day of the displayed month.
  const tabStopKey = useMemo(() => {
    if (focusedKey != null && keyDays.has(focusedKey)) return focusedKey
    if (fromKey != null && keyDays.has(fromKey)) return fromKey
    if (keyDays.has(todayKey)) return todayKey
    return dayKey(viewDate)
  }, [focusedKey, keyDays, fromKey, todayKey, viewDate])

  function focusDay(day: Date) {
    pendingFocusRef.current = dayKey(day)
    if (!isSameDay(startOfMonth(day), viewDate)) setViewDate(startOfMonth(day))
    setFocusedKey(dayKey(day))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const originKey = event.target instanceof HTMLElement ? event.target.dataset.day : undefined
    const origin = originKey == null ? undefined : keyDays.get(originKey)
    if (origin == null) return
    const { key, shiftKey } = event
    if (key === 'Enter' || key === ' ') {
      // The native button activation commits; disabled days stay inert.
      if (isDayDisabled(origin)) event.preventDefault()
      return
    }
    let next: Date | null = null
    if (key === 'ArrowLeft') next = addDays(origin, -1)
    else if (key === 'ArrowRight') next = addDays(origin, 1)
    else if (key === 'ArrowUp') next = addDays(origin, -7)
    else if (key === 'ArrowDown') next = addDays(origin, 7)
    else if (key === 'Home') next = startOfWeek(origin, resolvedWeekStart)
    else if (key === 'End') next = addDays(startOfWeek(origin, resolvedWeekStart), 6)
    else if (key === 'PageUp') next = addMonths(origin, shiftKey ? -12 : -1)
    else if (key === 'PageDown') next = addMonths(origin, shiftKey ? 12 : 1)
    if (next == null) return
    event.preventDefault()
    focusDay(next)
  }

  // Focus follows keyboard movement after the view has caught up.
  useLayoutEffect(() => {
    const pending = pendingFocusRef.current
    if (pending == null) return
    pendingFocusRef.current = null
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-slot="calendar-range-day"][data-day="${pending}"]`)
      ?.focus({ preventScroll: true })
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

  const dayState = (day: Date): CalendarDayState => {
    const range = rangeRole(day)
    const isToday = isSameDay(day, todayDate)
    const isDisabled = isDayDisabled(day)
    return {
      selected: range !== 'none',
      today: isToday,
      disabled: isDisabled,
      className: calendarRangeVariants({
        range,
        today: isToday && range === 'none',
        disabled: isDisabled,
      }).day(),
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
      ref={useMergeRefs([rootRef, ref])}
      data-slot="calendar-range"
      data-disabled={disabled || undefined}
      className={slots.base({ className })}
      {...props}
      role={props.role ?? (labelledBy || props['aria-label'] ? 'group' : undefined)}
      aria-labelledby={labelledBy}
      onKeyDown={handleKeyDown}
      onBlur={onBlur}
    >
      <div data-slot="calendar-range-header" className={slots.header()}>
        <IconButton
          aria-label="Previous month"
          disabled={disabled}
          onClick={() => setViewDate(addMonths(viewDate, -1))}
        >
          <ChevronLeftIcon />
        </IconButton>
        <div data-slot="calendar-range-title" id={titleId} aria-live="polite" className={slots.title()}>
          {formatMonthYear(viewDate, locale)}
        </div>
        <IconButton aria-label="Next month" disabled={disabled} onClick={() => setViewDate(addMonths(viewDate, 1))}>
          <ChevronRightIcon />
        </IconButton>
      </div>
      <CalendarGrid
        viewDate={viewDate}
        weekStartsOn={resolvedWeekStart}
        locale={locale}
        slotPrefix="calendar-range"
        titleId={titleId}
        tabStopKey={tabStopKey}
        multiselectable
        dayState={dayState}
        dayData={dayData}
        onSelect={select}
        onDayFocus={(day) => setFocusedKey(dayKey(day))}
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
