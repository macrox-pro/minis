/**
 * Local-calendar day arithmetic shared by the date components. Every value is a
 * local-midnight `Date` and day identity is the local Y-M-D triple, never a
 * timestamp: millisecond day math breaks on DST transitions.
 */

type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/**
 * A local-midnight `Date` from a Y-M-D triple. Built through `setFullYear`
 * because the multi-argument `Date` constructor remaps years 0-99 onto
 * 1900-1999; `setFullYear` sets the year verbatim.
 */
function localDate(year: number, month: number, day: number): Date {
  const date = new Date(2000, 0, 1)
  date.setFullYear(year, month, day)
  date.setHours(0, 0, 0, 0)
  return date
}

function startOfDay(date: Date): Date {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

/** Stable local `Y-M-D` key; two Dates on the same local day share it. */
function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

/** The local-midnight `Date` for a `dayKey` string; the inverse of `dayKey`. */
function dateFromKey(key: string): Date {
  const [year = 0, month = 0, day = 0] = key.split('-').map(Number)
  return localDate(year, month, day)
}

function addDays(date: Date, amount: number): Date {
  const next = startOfDay(date)
  next.setDate(next.getDate() + amount)
  return next
}

function calcDates(pivot: Date, length: number): Date[] {
  const mid = Math.floor(length / 2)
  return Array.from({ length }, (_, index) => addDays(pivot, index - mid))
}

function daysInMonth(year: number, month: number): number {
  return localDate(year, month + 1, 0).getDate()
}

/** Month add that clamps the day of month (Jan 31 + 1 month stays in February). */
function addMonths(date: Date, amount: number): Date {
  const day = date.getDate()
  const target = localDate(date.getFullYear(), date.getMonth() + amount, 1)
  target.setDate(Math.min(day, daysInMonth(target.getFullYear(), target.getMonth())))
  return target
}

function startOfMonth(date: Date): Date {
  return localDate(date.getFullYear(), date.getMonth(), 1)
}

function startOfWeek(date: Date, weekStartsOn: Weekday): Date {
  const next = startOfDay(date)
  next.setDate(next.getDate() - ((next.getDay() - weekStartsOn + 7) % 7))
  return next
}

/** Sign comparison on the local Y-M-D triple; ignores time of day. */
function compareDay(a: Date, b: Date): number {
  const year = a.getFullYear() - b.getFullYear()
  if (year !== 0) return year
  const month = a.getMonth() - b.getMonth()
  if (month !== 0) return month
  return a.getDate() - b.getDate()
}

function isSameDay(a: Date, b: Date): boolean {
  return dayKey(a) === dayKey(b)
}

/** Inclusive bounds check; `min` and `max` may each be omitted. */
function isWithinDay(date: Date, min?: Date, max?: Date): boolean {
  if (min != null && compareDay(date, min) < 0) return false
  if (max != null && compareDay(date, max) > 0) return false
  return true
}

/**
 * The weeks the displayed month spans (4-6) as 7-column rows. Days outside the
 * month are `null`: the month grid renders them as empty inert cells.
 */
function buildMonthGrid(viewDate: Date, weekStartsOn: Weekday): Array<Array<Date | null>> {
  const first = startOfMonth(viewDate)
  const last = localDate(first.getFullYear(), first.getMonth() + 1, 0)
  const gridStart = startOfWeek(first, weekStartsOn)
  const gridEnd = addDays(startOfWeek(last, weekStartsOn), 6)
  const rows: Array<Array<Date | null>> = []
  let cursor = gridStart
  while (compareDay(cursor, gridEnd) <= 0) {
    const row: Array<Date | null> = []
    for (let cell = 0; cell < 7; cell += 1) {
      const day = addDays(cursor, cell)
      row.push(day.getMonth() === first.getMonth() && day.getFullYear() === first.getFullYear() ? day : null)
    }
    rows.push(row)
    cursor = addDays(cursor, 7)
  }
  return rows
}

function weekdayOrder(weekStartsOn: Weekday): Weekday[] {
  return Array.from({ length: 7 }, (_, index) => ((weekStartsOn + index) % 7) as Weekday)
}

interface LocaleWeekInfo {
  firstDay?: number
}

/**
 * The CLDR first day of week from `Intl.Locale` week info when the engine
 * provides it. Engines expose two shapes: the standard `getWeekInfo()` method
 * (current Node/V8) and the legacy `.weekInfo` accessor (older Node, browsers).
 * CLDR numbers Monday 1 through Sunday 7; JS weekday numbers run Sunday 0
 * through Saturday 6, so only Sunday maps.
 */
function weekInfoFirstDay(tag: string): Weekday | null {
  let locale: Intl.Locale & { getWeekInfo?: () => LocaleWeekInfo; weekInfo?: LocaleWeekInfo }
  try {
    locale = new Intl.Locale(tag)
  } catch {
    // An invalid tag falls through to the next candidate.
    return null
  }
  try {
    const info = typeof locale.getWeekInfo === 'function' ? locale.getWeekInfo() : locale.weekInfo
    const firstDay = info?.firstDay
    if (typeof firstDay === 'number' && Number.isInteger(firstDay) && firstDay >= 1 && firstDay <= 7) {
      return (firstDay % 7) as Weekday
    }
  } catch {
    // The legacy accessor can reject unexpected receivers; fall through.
  }
  return null
}

/**
 * The first day of the week: the explicit value wins; otherwise the locale's
 * `Intl.Locale` week info when available (invalid tags retry with the runtime
 * locale); the deterministic fallback is Monday.
 */
function resolveWeekStartsOn(locale: string | undefined, explicit?: Weekday): Weekday {
  if (explicit != null) return explicit
  const tags: string[] = []
  if (locale != null) tags.push(locale)
  try {
    tags.push(new Intl.DateTimeFormat().resolvedOptions().locale)
  } catch {
    // No runtime locale — fall through to Monday.
  }
  for (const tag of tags) {
    const firstDay = weekInfoFirstDay(tag)
    if (firstDay != null) return firstDay
  }
  return 1
}

const maxDateFormatters = 64
const dateFormatters = new Map<string, Intl.DateTimeFormat>()

function resolveDateFormatter(locale: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = JSON.stringify([locale, options])
  const cached = dateFormatters.get(key)
  if (cached !== undefined) return cached

  let formatter: Intl.DateTimeFormat
  try {
    formatter = new Intl.DateTimeFormat(locale, options)
  } catch (error) {
    if (locale === undefined) throw error
    // An invalid BCP 47 tag falls back to the runtime locale.
    formatter = resolveDateFormatter(undefined, options)
  }

  if (dateFormatters.size >= maxDateFormatters) {
    const oldest = dateFormatters.keys().next()
    if (!oldest.done) dateFormatters.delete(oldest.value)
  }
  dateFormatters.set(key, formatter)
  return formatter
}

function safeFormat(date: Date, locale: string | undefined, options: Intl.DateTimeFormatOptions): string {
  return resolveDateFormatter(locale, options).format(date)
}

function formatWeekdayNarrow(date: Date, locale?: string): string {
  return safeFormat(date, locale, { weekday: 'narrow' })
}

function formatWeekdayLong(date: Date, locale?: string): string {
  return safeFormat(date, locale, { weekday: 'long' })
}

function formatMonthYear(date: Date, locale?: string): string {
  return safeFormat(date, locale, { month: 'long', year: 'numeric' })
}

function formatDateMedium(date: Date, locale?: string): string {
  return safeFormat(date, locale, { dateStyle: 'medium' })
}

function formatDateFull(date: Date, locale?: string): string {
  return safeFormat(date, locale, { dateStyle: 'full' })
}

export {
  addDays,
  addMonths,
  buildMonthGrid,
  calcDates,
  compareDay,
  dateFromKey,
  dayKey,
  daysInMonth,
  formatDateFull,
  formatDateMedium,
  formatMonthYear,
  formatWeekdayLong,
  formatWeekdayNarrow,
  isSameDay,
  isWithinDay,
  localDate,
  resolveWeekStartsOn,
  startOfDay,
  startOfMonth,
  startOfWeek,
  weekdayOrder,
}
export type { Weekday }
