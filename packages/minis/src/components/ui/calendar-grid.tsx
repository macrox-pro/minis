import type { CSSProperties } from 'react'

import type { Weekday } from '../../lib/calendar-date'
import {
  addDays,
  buildMonthGrid,
  dayKey,
  formatDateFull,
  formatWeekdayNarrow,
  startOfWeek,
  weekdayOrder,
} from '../../lib/calendar-date'
import { Badge } from './badge'
import { Caption } from './caption'
import { Text } from './text'

/**
 * Parent-computed state for one day of the grid. The recipe classes are
 * resolved by the owner component so `Calendar` and `CalendarRange` keep their
 * own variants without this shared grid knowing a recipe. The button is an
 * unpainted full-cell hit target; the indicator span is the only painted day
 * shape and the optional band span paints the range layer on the cell.
 */
interface CalendarDayState {
  selected: boolean
  today: boolean
  disabled: boolean
  /** The day button (hit target) classes. */
  className: string
  /** The inner circular indicator classes. */
  indicatorClassName: string
  /** The cell-layer range band classes; absent outside multi-day ranges. */
  bandClassName?: string
  /** Inline band background for a custom range highlight; absent without one. */
  bandStyle?: CSSProperties
  /** Inline day-type colors for the indicator; absent when day types are ignored. */
  indicatorStyle?: CSSProperties
  /** Present on a pinned day; `contrast` swaps the default dot to `primary-foreground`. */
  pin?: { color?: string; contrast: boolean }
  /** The resolved day type name, echoed onto the day button as `data-day-type`. */
  dayTypeName?: string
}

type CalendarGridProps = {
  /** The displayed month; the grid renders exactly the weeks it spans. */
  viewDate: Date
  weekStartsOn: Weekday
  locale?: string
  /** Prefix for every `data-slot` (`calendar`, `calendar-range`). */
  slotPrefix: string
  /** Id of the month title element, referenced by the grid's `aria-labelledby`. */
  titleId?: string
  /** Key of the roving tab stop; the owner resolves focused/selected/today/first. */
  tabStopKey: string
  /** Declares multiple selected cells (CalendarRange); single selection omits it. */
  multiselectable?: boolean
  dayState: (day: Date) => CalendarDayState
  /** Extra data attributes for range marks (`data-range`, `data-range-end`). */
  dayData?: (day: Date) => Record<string, string | undefined>
  onSelect: (day: Date) => void
  onDayFocus: (day: Date) => void
  gridClassName: string
  weekdaysClassName: string
  weekdayClassName: string
  rowClassName: string
  cellClassName: string
}

/**
 * The month grid shared by `Calendar` and `CalendarRange`. Presentational and
 * keyboard-free on purpose: the owner attaches one `onKeyDown` on its root so
 * the caller's handler runs first (the CalendarStrip contract) and owns the
 * roving focus state through `tabStopKey` / `onDayFocus`. Week rows span only
 * the weeks of the displayed month; leading and trailing cells stay empty and
 * inert — there is no out-of-month day button.
 */
function CalendarGrid({
  viewDate,
  weekStartsOn,
  locale,
  slotPrefix,
  titleId,
  tabStopKey,
  multiselectable = false,
  dayState,
  dayData,
  onSelect,
  onDayFocus,
  gridClassName,
  weekdaysClassName,
  weekdayClassName,
  rowClassName,
  cellClassName,
}: CalendarGridProps) {
  const rows = buildMonthGrid(viewDate, weekStartsOn)
  const gridStart = startOfWeek(viewDate, weekStartsOn)
  const weekdays = weekdayOrder(weekStartsOn)

  return (
    <div
      data-slot={`${slotPrefix}-grid`}
      role="grid"
      aria-labelledby={titleId}
      aria-multiselectable={multiselectable ? 'true' : undefined}
      className={gridClassName}
    >
      <div role="row" aria-hidden="true" data-slot={`${slotPrefix}-weekdays`} className={weekdaysClassName}>
        {weekdays.map((weekday, index) => (
          <div key={weekday} data-slot={`${slotPrefix}-weekday`} className={weekdayClassName}>
            <Caption>{formatWeekdayNarrow(addDays(gridStart, index), locale)}</Caption>
          </div>
        ))}
      </div>
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} role="row" data-slot={`${slotPrefix}-row`} className={rowClassName}>
          {row.map((day, cellIndex) => {
            if (day == null) {
              return <div key={cellIndex} role="gridcell" data-slot={`${slotPrefix}-cell`} className={cellClassName} />
            }
            const state = dayState(day)
            const key = dayKey(day)
            return (
              <div
                key={key}
                role="gridcell"
                data-slot={`${slotPrefix}-cell`}
                aria-selected={state.selected}
                className={cellClassName}
              >
                {state.bandClassName != null ? (
                  <span
                    aria-hidden="true"
                    data-slot={`${slotPrefix}-band`}
                    className={state.bandClassName}
                    style={state.bandStyle}
                  />
                ) : null}
                <button
                  type="button"
                  data-slot={`${slotPrefix}-day`}
                  data-day={key}
                  data-selected={state.selected || undefined}
                  data-today={state.today || undefined}
                  data-disabled={state.disabled || undefined}
                  data-pinned={state.pin != null ? 'true' : undefined}
                  data-day-type={state.dayTypeName}
                  {...dayData?.(day)}
                  aria-label={formatDateFull(day, locale)}
                  aria-current={state.today ? 'date' : undefined}
                  aria-disabled={state.disabled || undefined}
                  tabIndex={key === tabStopKey ? 0 : -1}
                  className={state.className}
                  onClick={() => {
                    if (!state.disabled) onSelect(day)
                  }}
                  onFocus={() => onDayFocus(day)}
                >
                  <span
                    data-slot={`${slotPrefix}-day-indicator`}
                    className={state.indicatorClassName}
                    style={state.indicatorStyle}
                  >
                    <Text weight="2">{day.getDate()}</Text>
                    {state.pin != null ? (
                      <span
                        aria-hidden="true"
                        data-slot={`${slotPrefix}-pin`}
                        className="absolute inset-x-0 bottom-1 flex justify-center"
                      >
                        <Badge
                          type="dot"
                          size="sm"
                          className={state.pin.contrast ? 'bg-primary-foreground' : undefined}
                          style={state.pin.color != null ? { backgroundColor: state.pin.color } : undefined}
                        />
                      </span>
                    ) : null}
                  </span>
                </button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export { CalendarGrid }
export type { CalendarDayState, CalendarGridProps }
