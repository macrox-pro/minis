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

const calendarRecipe = defineVariants({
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
    selected: {
      true: { day: 'bg-primary text-primary-foreground' },
      false: { day: 'text-foreground hover:bg-secondary' },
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
  defaultVariants: { selected: false, today: false, disabled: false },
})

const calendarVariants = tv(calendarRecipe)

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
  /** First day of the week; derived from the locale when omitted. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Inclusive lower bound. */
  minDate?: Date
  /** Inclusive upper bound. */
  maxDate?: Date
  /** Extra disabled days; bounds apply first. */
  isDateDisabled?: (date: Date) => boolean
  /** The day that renders the today marker; defaults to the current date. */
  today?: Date
  /** Disables navigation and makes every day unselectable. */
  disabled?: boolean
}

function Calendar(controlProps: CalendarProps) {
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
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue: defaultValue == null ? null : startOfDay(defaultValue),
    // The component only commits concrete days; the caller clears through `value`.
    onChange: (date) => {
      if (date != null) onValueChange?.(date)
    },
  })
  const [viewDate, setViewDate] = useState(() => startOfMonth(selected ?? todayDate))
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const pendingFocusRef = useRef<string | null>(null)
  const resolvedWeekStart = resolveWeekStartsOn(locale, weekStartsOn)

  // A controlled selection moves the displayed month to its month. The view is
  // adjusted during render (the documented prop-change pattern) so the caller's
  // re-render lands in one pass; the change is detected on the month key, not
  // on Date identity.
  const valueMonth = value == null ? null : startOfMonth(value)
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

  const selectedKey = selected == null ? null : dayKey(selected)
  const todayKey = dayKey(todayDate)
  // Tab stop: the focused day, else the selected day, else today, else the
  // first day of the displayed month.
  const tabStopKey = useMemo(() => {
    if (focusedKey != null && keyDays.has(focusedKey)) return focusedKey
    if (selectedKey != null && keyDays.has(selectedKey)) return selectedKey
    if (keyDays.has(todayKey)) return todayKey
    return dayKey(viewDate)
  }, [focusedKey, keyDays, selectedKey, todayKey, viewDate])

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
      ?.querySelector<HTMLButtonElement>(`[data-slot="calendar-day"][data-day="${pending}"]`)
      ?.focus({ preventScroll: true })
  })

  function select(day: Date) {
    if (isDayDisabled(day)) return
    setSelected(startOfDay(day))
  }

  const dayState = (day: Date): CalendarDayState => {
    const isSelected = selected != null && isSameDay(day, selected)
    const isToday = isSameDay(day, todayDate)
    const isDisabled = isDayDisabled(day)
    return {
      selected: isSelected,
      today: isToday,
      disabled: isDisabled,
      className: calendarVariants({ selected: isSelected, today: isToday, disabled: isDisabled }).day(),
    }
  }

  const slots = calendarVariants()

  return (
    <div
      ref={useMergeRefs([rootRef, ref])}
      data-slot="calendar"
      data-disabled={disabled || undefined}
      className={slots.base({ className })}
      {...props}
      role={props.role ?? (labelledBy || props['aria-label'] ? 'group' : undefined)}
      aria-labelledby={labelledBy}
      onKeyDown={handleKeyDown}
      onBlur={onBlur}
    >
      <div data-slot="calendar-header" className={slots.header()}>
        <IconButton
          aria-label="Previous month"
          disabled={disabled}
          onClick={() => setViewDate(addMonths(viewDate, -1))}
        >
          <ChevronLeftIcon />
        </IconButton>
        <div data-slot="calendar-title" id={titleId} aria-live="polite" className={slots.title()}>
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
        slotPrefix="calendar"
        titleId={titleId}
        tabStopKey={tabStopKey}
        dayState={dayState}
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

export { Calendar, calendarVariants }
export type { CalendarProps }
