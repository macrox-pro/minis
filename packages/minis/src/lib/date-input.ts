import { compareDay, daysInMonth, localDate } from './calendar-date'

/**
 * Locale-derived masked date entry shared by the date input. The segment order
 * and separator come from the locale's `Intl.DateTimeFormat` printing, digits
 * are the only accepted characters, and validation is strict calendar
 * arithmetic through the century-safe `localDate` (see calendar-date.ts).
 */

type DateSegment = 'day' | 'month' | 'year'

interface DateFormat {
  /** Segment order as the locale prints it. */
  order: readonly DateSegment[]
  /** Separator between the segments. */
  separator: string
  /** Digit pattern, e.g. `DD/MM/YYYY`; doubles as the input placeholder. */
  pattern: string
}

const segmentLengths: Record<DateSegment, number> = { day: 2, month: 2, year: 4 }

/** Deterministic fallback when `Intl` yields nothing usable: US `MM/DD/YYYY`. */
const fallbackFormat: DateFormat = { order: ['month', 'day', 'year'], separator: '/', pattern: 'MM/DD/YYYY' }

// A reference day whose printed month (12) and day (29) are distinct two-digit
// strings, so `formatToParts` values identify their segments unambiguously.
const referenceDate = new Date(2021, 11, 29)

const formatCache = new Map<string, DateFormat>()

function readDateFormat(locale: string | undefined): DateFormat | null {
  let parts: Intl.DateTimeFormatPart[]
  try {
    const format = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      calendar: 'gregory',
      numberingSystem: 'latn',
    })
    parts = format.formatToParts(referenceDate)
  } catch {
    // An invalid BCP 47 tag falls through to the next candidate.
    return null
  }
  const order: DateSegment[] = []
  let separator: string | null = null
  for (const part of parts) {
    if (part.type === 'year' || part.type === 'month' || part.type === 'day') {
      if (!order.includes(part.type)) order.push(part.type)
    } else if (part.type === 'literal') {
      separator ??= part.value
    }
  }
  if (order.length !== 3 || separator == null || separator === '') return null
  const pattern = order
    .map((segment) => (segment === 'year' ? 'YYYY' : segment === 'month' ? 'MM' : 'DD'))
    .join(separator)
  return { order, separator, pattern }
}

/**
 * The date format for a BCP 47 locale: derived from `Intl` printing, retried
 * with the runtime locale for invalid tags, with the US pattern as the
 * deterministic fallback. Memoized per locale.
 */
function resolveDateFormat(locale?: string): DateFormat {
  const key = locale ?? ''
  const cached = formatCache.get(key)
  if (cached != null) return cached
  let resolved: DateFormat | null = null
  for (const tag of locale == null ? [undefined] : [locale, undefined]) {
    resolved = readDateFormat(tag)
    if (resolved != null) break
  }
  const format = resolved ?? fallbackFormat
  formatCache.set(key, format)
  return format
}

/** Whether the text fills every segment of the format (still not necessarily valid). */
function isDateTextComplete(text: string, format: DateFormat): boolean {
  const segments = text.split(format.separator)
  if (segments.length !== 3) return false
  return format.order.every((segment, index) => {
    const value = segments[index] ?? ''
    return /^\d+$/.test(value) && value.length === segmentLengths[segment]
  })
}

/** Weave digits into the locale mask; extra digits beyond the pattern drop. */
function maskDateDigits(digits: string, format: DateFormat): string {
  let rest = digits
  const parts: string[] = []
  for (const segment of format.order) {
    if (rest.length === 0) break
    const length = segmentLengths[segment]
    parts.push(rest.slice(0, length))
    rest = rest.slice(length)
  }
  return parts.join(format.separator)
}

/**
 * Parse a complete masked date into a local-midnight `Date`, or `null`. The
 * month length and century safety come from the shared day arithmetic; the
 * component round-trip guards `setFullYear` against engine year remapping.
 */
function parseMaskedDate(text: string, format: DateFormat): Date | null {
  const segments = text.split(format.separator)
  if (segments.length !== 3) return null
  const values = new Map<DateSegment, number>()
  for (const [index, segment] of format.order.entries()) {
    const raw = segments[index] ?? ''
    if (!/^\d+$/.test(raw) || raw.length !== segmentLengths[segment]) return null
    values.set(segment, Number(raw))
  }
  const year = values.get('year')
  const month = values.get('month')
  const day = values.get('day')
  if (year == null || month == null || day == null) return null
  if (month < 1 || month > 12) return null
  if (day < 1 || day > daysInMonth(year, month - 1)) return null
  const date = localDate(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return date
}

/** Print a local-midnight date in the locale pattern, zero-padding segments. */
function formatDateForInput(date: Date, format: DateFormat): string {
  const tokens: Record<DateSegment, string> = {
    day: String(date.getDate()).padStart(2, '0'),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    year: String(date.getFullYear()).padStart(4, '0'),
  }
  return format.order.map((segment) => tokens[segment]).join(format.separator)
}

/** Inclusive bounds and the extra predicate; mirrors the Calendar disabled model. */
function isDateAllowed(
  date: Date,
  bounds: { minDate?: Date; maxDate?: Date; isDateDisabled?: (date: Date) => boolean },
): boolean {
  if (bounds.minDate != null && compareDay(date, bounds.minDate) < 0) return false
  if (bounds.maxDate != null && compareDay(date, bounds.maxDate) > 0) return false
  return !(bounds.isDateDisabled?.(date) ?? false)
}

export { formatDateForInput, isDateAllowed, isDateTextComplete, maskDateDigits, parseMaskedDate, resolveDateFormat }
export type { DateFormat, DateSegment }
