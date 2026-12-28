import type { Dispatch, KeyboardEvent, RefObject, SetStateAction } from 'react'
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'

import {
  addDays,
  addMonths,
  buildMonthGrid,
  dayKey,
  isSameDay,
  startOfMonth,
  startOfWeek,
  type Weekday,
} from '../lib/calendar-date'

interface UseCalendarNavigationOptions {
  /** Prefix of the day buttons' `data-slot`, used to restore DOM focus after a view change. */
  slotPrefix: string
  /** First day of the week; Home/End jump to the focused week bounds. */
  weekStartsOn: Weekday
  /** Roving fallback after the focused day: the selected day or the range start. */
  anchorKey: string | null
  /** Roving fallback before the anchor: the today key, `null` before the client resolves it. */
  todayKey: string | null
  /** Initial displayed month: the resolved selection's month, else today's, else the documented fallback. */
  initialMonth: Date
  /** The live today's month when resolved, `null` before that; a first arrival corrects a fallback view. */
  todayMonth: Date | null
  /** The controlled value's month; a change moves the displayed month during render. */
  valueMonth: Date | null
  /** Days the kit must not commit; Enter/Space on them is prevented. */
  isDayDisabled: (day: Date) => boolean
  /** The caller's `onKeyDown`; it runs first and can cancel the kit movement. */
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
}

interface UseCalendarNavigationResult {
  viewDate: Date
  setViewDate: Dispatch<SetStateAction<Date>>
  rootRef: RefObject<HTMLDivElement | null>
  /** Key of the single roving tab stop inside the displayed month. */
  tabStopKey: string
  /** Grid `onDayFocus` handler tracking the roving stop. */
  handleDayFocus: (day: Date) => void
  /** Root `onKeyDown` handler: the caller runs first, then the APG date-grid movement. */
  handleKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

/**
 * The month-grid navigation state shared by `Calendar` and `CalendarRange`:
 * the displayed month with controlled-month sync, the memoized month/key maps,
 * the roving tab stop and the APG date-grid keyboard. Selection stays with the
 * owner component; the hook only moves focus and the view. Keyboard movement is
 * the caller-cancellable contract of the catalog: the caller's `onKeyDown` runs
 * first and a `preventDefault()` cancels the kit movement.
 */
function useCalendarNavigation({
  slotPrefix,
  weekStartsOn,
  anchorKey,
  todayKey,
  initialMonth,
  todayMonth,
  valueMonth,
  isDayDisabled,
  onKeyDown,
}: UseCalendarNavigationOptions): UseCalendarNavigationResult {
  const [viewDate, setViewDate] = useState(() => initialMonth)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const pendingFocusRef = useRef<string | null>(null)

  // A controlled value starting in another month moves the displayed month
  // during render (the documented prop-change pattern) so the caller's
  // re-render lands in one pass; the change is detected on the month key, not
  // on Date identity.
  const valueMonthKey = valueMonth == null ? null : dayKey(valueMonth)
  const [lastValueMonthKey, setLastValueMonthKey] = useState<string | null>(valueMonthKey)
  if (valueMonthKey !== lastValueMonthKey) {
    setLastValueMonthKey(valueMonthKey)
    if (valueMonth != null) setViewDate(valueMonth)
  }

  // The server/hydration view seeds the caller's deterministic fallback month;
  // when the live today first resolves there, the view moves to it once —
  // and only while no selection anchors the view. Pure client renders start
  // on the real today month, so this correction is a no-op for them.
  const [seededMonthKey] = useState(() => dayKey(initialMonth))
  const todayMonthKey = todayMonth == null ? null : dayKey(todayMonth)
  const [lastTodayMonthKey, setLastTodayMonthKey] = useState<string | null>(todayMonthKey)
  if (todayMonth != null && todayMonthKey !== lastTodayMonthKey) {
    setLastTodayMonthKey(todayMonthKey)
    if (anchorKey == null && dayKey(viewDate) === seededMonthKey) setViewDate(startOfMonth(todayMonth))
  }

  const monthDays = useMemo(() => buildMonthGrid(viewDate, weekStartsOn), [viewDate, weekStartsOn])
  const keyDays = useMemo(() => {
    const days = new Map<string, Date>()
    for (const row of monthDays) {
      for (const day of row) {
        if (day != null) days.set(dayKey(day), day)
      }
    }
    return days
  }, [monthDays])

  // Tab stop: the focused day, else the anchor day, else today, else the first
  // day of the displayed month.
  const tabStopKey = useMemo(() => {
    if (focusedKey != null && keyDays.has(focusedKey)) return focusedKey
    if (anchorKey != null && keyDays.has(anchorKey)) return anchorKey
    if (todayKey != null && keyDays.has(todayKey)) return todayKey
    return dayKey(viewDate)
  }, [focusedKey, keyDays, anchorKey, todayKey, viewDate])

  const focusDay = useCallback(
    (day: Date) => {
      pendingFocusRef.current = dayKey(day)
      if (!isSameDay(startOfMonth(day), viewDate)) setViewDate(startOfMonth(day))
      setFocusedKey(dayKey(day))
    },
    [viewDate],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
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
      else if (key === 'Home') next = startOfWeek(origin, weekStartsOn)
      else if (key === 'End') next = addDays(startOfWeek(origin, weekStartsOn), 6)
      else if (key === 'PageUp') next = addMonths(origin, shiftKey ? -12 : -1)
      else if (key === 'PageDown') next = addMonths(origin, shiftKey ? 12 : 1)
      if (next == null) return
      event.preventDefault()
      focusDay(next)
    },
    [onKeyDown, keyDays, isDayDisabled, weekStartsOn, focusDay],
  )

  // Focus follows keyboard movement after the view has caught up.
  useLayoutEffect(() => {
    const pending = pendingFocusRef.current
    if (pending == null) return
    pendingFocusRef.current = null
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-slot="${slotPrefix}-day"][data-day="${pending}"]`)
      ?.focus({ preventScroll: true })
  })

  const handleDayFocus = useCallback((day: Date) => {
    setFocusedKey(dayKey(day))
  }, [])

  return { viewDate, setViewDate, rootRef, tabStopKey, handleDayFocus, handleKeyDown }
}

export { useCalendarNavigation }
export type { UseCalendarNavigationOptions, UseCalendarNavigationResult }
