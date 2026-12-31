import { formatTimeValue } from './time-input'

/**
 * Pure geometry and value helpers of the two-column time wheel: the canonical
 * parts of a value (placeholder `00`/`00` when empty), row math for centering a
 * three-row scroll-snap column, and keyboard index movement. DOM reads stay in
 * the hook; these functions only take numbers and strings.
 */

/** Rows visible in a wheel column at once. */
const TIME_PICKER_VISIBLE_ROWS = 3

/** Row height used when the column has no layout height (SSR/tests): `h-control-lg`. */
const TIME_PICKER_FALLBACK_ROW_HEIGHT = 48

/**
 * Quiet period used only on hosts without the Element `scrollend` event, in
 * ms. Native `scrollend` commits immediately when available; this fallback
 * waits for movement to stop before committing the nearest snapped row.
 */
const TIME_PICKER_SCROLL_END_FALLBACK_DELAY = 150

/** Options moved by PageUp/PageDown. */
const TIME_PICKER_PAGE_STEP = 5

type TimePartsValue = {
  hours: string
  minutes: string
}

/** The canonical hour/minute strings of a value; an empty value shows `00`/`00`. */
function timePickerParts(value: string | null): TimePartsValue {
  if (value == null) return { hours: '00', minutes: '00' }
  const [hours = '00', minutes = '00'] = value.split(':')
  return { hours, minutes }
}

/** Combine wheel parts into a canonical `'HH:mm'` value. */
function timePickerValue(hours: string, minutes: string): string {
  return formatTimeValue(`${hours}:${minutes}`) ?? '00:00'
}

/**
 * The row height derived from the column's measured scrollport height (three
 * visible rows), falling back to the `h-control-lg` 48px token default.
 */
function wheelRowHeight(clientHeight: number): number {
  if (!Number.isFinite(clientHeight) || clientHeight <= 0) return TIME_PICKER_FALLBACK_ROW_HEIGHT
  return clientHeight / TIME_PICKER_VISIBLE_ROWS
}

/** The scrollTop that centers the option at `index` in a three-row column. */
function wheelScrollTopForIndex(index: number, rowHeight: number): number {
  return Math.max(0, index) * rowHeight
}

/** The option index nearest to a scrollTop, clamped to the option range. */
function wheelIndexForScrollTop(scrollTop: number, rowHeight: number, count: number): number {
  if (count <= 0) return 0
  const row = Number.isFinite(rowHeight) && rowHeight > 0 ? rowHeight : TIME_PICKER_FALLBACK_ROW_HEIGHT
  const safeTop = Number.isFinite(scrollTop) ? scrollTop : 0
  const index = Math.round(safeTop / row)
  return Math.min(count - 1, Math.max(0, index))
}

/**
 * The next wheel index for a navigation key, or `null` when the key does not
 * move the wheel: ArrowUp/Down ±1, Home/End bounds, PageUp/PageDown ±5.
 * Movement clamps at the ends, so a boundary key returns the same index.
 */
function nextWheelIndex(index: number, key: string, count: number): number | null {
  if (count <= 0) return null
  const current = Math.min(count - 1, Math.max(0, index))
  if (key === 'ArrowDown') return Math.min(count - 1, current + 1)
  if (key === 'ArrowUp') return Math.max(0, current - 1)
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (key === 'PageDown') return Math.min(count - 1, current + TIME_PICKER_PAGE_STEP)
  if (key === 'PageUp') return Math.max(0, current - TIME_PICKER_PAGE_STEP)
  return null
}

export {
  nextWheelIndex,
  TIME_PICKER_FALLBACK_ROW_HEIGHT,
  TIME_PICKER_PAGE_STEP,
  TIME_PICKER_SCROLL_END_FALLBACK_DELAY,
  TIME_PICKER_VISIBLE_ROWS,
  timePickerParts,
  timePickerValue,
  wheelIndexForScrollTop,
  wheelRowHeight,
  wheelScrollTopForIndex,
}
export type { TimePartsValue }
