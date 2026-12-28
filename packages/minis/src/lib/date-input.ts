import { compareDay, daysInMonth, localDate } from './calendar-date'
import { joinWithLiterals, parseTokenMask } from './token-mask'

/**
 * Masked date entry shared by the date input: an explicit `DD`/`MM`/`YYYY`
 * token mask when the caller passes one, otherwise the locale's
 * `Intl.DateTimeFormat` printing. Digits are the only accepted characters,
 * and validation is strict calendar arithmetic through the century-safe
 * `localDate` (see calendar-date.ts).
 */

type DateSegment = 'day' | 'month' | 'year'

interface DateFormat {
  /** Segment order as the mask or locale prints it. */
  order: readonly DateSegment[]
  /** Primary separator (the first literal); kept for display and back-compat. */
  separator: string
  /** Digit pattern, e.g. `DD/MM/YYYY`; doubles as the input placeholder. */
  pattern: string
  /** Literal separators between adjacent segments, one per gap. */
  literals: readonly string[]
}

const segmentLengths: Record<DateSegment, number> = { day: 2, month: 2, year: 4 }

/** Deterministic fallback when `Intl` yields nothing usable: US `MM/DD/YYYY`. */
const fallbackFormat: DateFormat = {
  order: ['month', 'day', 'year'],
  separator: '/',
  pattern: 'MM/DD/YYYY',
  literals: ['/', '/'],
}

// A reference day whose printed month (12) and day (29) are distinct two-digit
// strings, so `formatToParts` values identify their segments unambiguously.
const referenceDate = new Date(2021, 11, 29)

const formatCache = new Map<string, DateFormat>()

const dateTokens = ['DD', 'MM', 'YYYY'] as const

const segmentByToken: Record<string, DateSegment> = { DD: 'day', MM: 'month', YYYY: 'year' }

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
  return { order, separator, pattern, literals: [separator, separator] }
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

/**
 * The date format for an explicit `DD`/`MM`/`YYYY` mask or, when the mask is
 * omitted or malformed (wrong case, missing/duplicate tokens, leading/trailing
 * literal, separators with ASCII letters or digits), the locale-derived
 * format. Memoized per mask and locale.
 */
function resolveDateInputFormat(mask: string | undefined, locale?: string): DateFormat {
  const key = `${mask == null ? '' : mask}\u0000${locale ?? ''}`
  const cached = formatCache.get(key)
  if (cached != null) return cached
  let format = mask == null ? null : buildMaskFormat(mask)
  if (format == null) format = resolveDateFormat(locale)
  formatCache.set(key, format)
  return format
}

function buildMaskFormat(mask: string): DateFormat | null {
  const parsed = parseTokenMask(mask, [...dateTokens])
  if (parsed == null) return null
  const order = parsed.order.map((token) => segmentByToken[token] ?? 'day')
  return { order, separator: parsed.literals[0] ?? '', pattern: parsed.pattern, literals: parsed.literals }
}

/**
 * Whether the text fills every segment of the format, honoring the per-gap
 * literals (still not necessarily valid).
 */
function isDateTextComplete(text: string, format: DateFormat): boolean {
  let cursor = 0
  for (const [index, segment] of format.order.entries()) {
    const length = segmentLengths[segment]
    const value = text.slice(cursor, cursor + length)
    if (!/^\d+$/.test(value) || value.length !== length) return false
    cursor += length
    const literal = format.literals[index]
    if (literal != null) {
      if (!text.startsWith(literal, cursor)) return false
      cursor += literal.length
    }
  }
  return cursor === text.length
}

/** Weave digits into the format; extra digits beyond the pattern drop. */
function maskDateDigits(digits: string, format: DateFormat): string {
  let rest = digits
  const parts: string[] = []
  for (const segment of format.order) {
    if (rest.length === 0) break
    parts.push(rest.slice(0, segmentLengths[segment]))
    rest = rest.slice(segmentLengths[segment])
  }
  return joinWithLiterals(parts, format.literals)
}

/**
 * Parse a complete masked date into a local-midnight `Date`, or `null`. The
 * month length and century safety come from the shared day arithmetic; the
 * component round-trip guards `setFullYear` against engine year remapping.
 */
function parseMaskedDate(text: string, format: DateFormat): Date | null {
  let cursor = 0
  const values = new Map<DateSegment, number>()
  for (const [index, segment] of format.order.entries()) {
    const length = segmentLengths[segment]
    const raw = text.slice(cursor, cursor + length)
    if (!/^\d+$/.test(raw) || raw.length !== length) return null
    values.set(segment, Number(raw))
    cursor += length
    const literal = format.literals[index]
    if (literal != null) {
      if (!text.startsWith(literal, cursor)) return null
      cursor += literal.length
    }
  }
  if (cursor !== text.length) return null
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

/** Print a local-midnight date in the format pattern, zero-padding segments. */
function formatDateForInput(date: Date, format: DateFormat): string {
  const tokens: Record<DateSegment, string> = {
    day: String(date.getDate()).padStart(2, '0'),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    year: String(date.getFullYear()).padStart(4, '0'),
  }
  return joinWithLiterals(
    format.order.map((segment) => tokens[segment]),
    format.literals,
  )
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

export {
  formatDateForInput,
  isDateAllowed,
  isDateTextComplete,
  maskDateDigits,
  parseMaskedDate,
  resolveDateFormat,
  resolveDateInputFormat,
}
export type { DateFormat, DateSegment }
