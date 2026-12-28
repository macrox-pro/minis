import { joinWithLiterals, parseTokenMask } from './token-mask'

/**
 * Masked 24-hour time entry shared by the time input: an explicit `HH`/`mm`
 * token mask when the caller passes one, otherwise the fixed `HH:mm` digits.
 * The canonical value stays `'HH:mm'` in 24-hour terms no matter how the mask
 * orders or separates the segments, and the minute-step option list for the
 * picker lives here too.
 */

type TimeSegment = 'hours' | 'minutes'

interface TimeFormat {
  /** Segment order as the mask prints it. */
  order: readonly TimeSegment[]
  /** Literal separators between adjacent segments, one per gap. */
  literals: readonly string[]
  /** Digit pattern, e.g. `HH:mm`; doubles as the input placeholder. */
  pattern: string
}

/** The omitted-mask format: canonical 24-hour `HH:mm`. */
const defaultTimeFormat: TimeFormat = { order: ['hours', 'minutes'], literals: [':'], pattern: 'HH:mm' }

const timeTokenLengths: Record<TimeSegment, number> = { hours: 2, minutes: 2 }

const segmentByToken: Record<string, TimeSegment> = { HH: 'hours', mm: 'minutes' }

/**
 * The time format for an explicit `HH`/`mm` mask in any token order, or the
 * default `HH:mm` when the mask is omitted or malformed (wrong case, missing
 * or duplicate tokens, leading/trailing literal, alphanumeric literals).
 */
function resolveTimeInputFormat(mask: string | undefined): TimeFormat {
  if (mask == null) return defaultTimeFormat
  const parsed = parseTokenMask(mask, ['HH', 'mm'])
  if (parsed == null) return defaultTimeFormat
  return {
    order: parsed.order.map((token) => segmentByToken[token] ?? 'hours'),
    literals: parsed.literals,
    pattern: parsed.pattern,
  }
}

/** Weave digits into the format; extra digits beyond the pattern drop. */
function maskTimeDigits(digits: string, format: TimeFormat = defaultTimeFormat): string {
  let rest = digits
  const parts: string[] = []
  for (const segment of format.order) {
    if (rest.length === 0) break
    parts.push(rest.slice(0, timeTokenLengths[segment]))
    rest = rest.slice(timeTokenLengths[segment])
  }
  return joinWithLiterals(parts, format.literals)
}

/** Whether the text fills the format shape (still not necessarily in range). */
function isTimeTextComplete(text: string, format: TimeFormat = defaultTimeFormat): boolean {
  let cursor = 0
  for (const [index, segment] of format.order.entries()) {
    const length = timeTokenLengths[segment]
    const value = text.slice(cursor, cursor + length)
    if (!/^\d{2}$/.test(value)) return false
    cursor += length
    const literal = format.literals[index]
    if (literal != null) {
      if (!text.startsWith(literal, cursor)) return false
      cursor += literal.length
    }
  }
  return cursor === text.length
}

/**
 * Parse a complete masked time into the canonical 24-hour `'HH:mm'`, or
 * `null` unless both segments are in range regardless of their mask order.
 */
function parseMaskedTime(text: string, format: TimeFormat = defaultTimeFormat): string | null {
  let cursor = 0
  const values = new Map<TimeSegment, string>()
  for (const [index, segment] of format.order.entries()) {
    const length = timeTokenLengths[segment]
    const raw = text.slice(cursor, cursor + length)
    if (!/^\d{2}$/.test(raw)) return null
    values.set(segment, raw)
    cursor += length
    const literal = format.literals[index]
    if (literal != null) {
      if (!text.startsWith(literal, cursor)) return null
      cursor += literal.length
    }
  }
  if (cursor !== text.length) return null
  const hours = values.get('hours')
  const minutes = values.get('minutes')
  if (hours == null || minutes == null) return null
  if (Number(hours) > 23 || Number(minutes) > 59) return null
  return `${hours}:${minutes}`
}

/** Print the canonical `'HH:mm'` value in the format order and separators. */
function formatTimeForInput(value: string, format: TimeFormat): string {
  const [hours = '', minutes = ''] = value.split(':')
  const tokens: Record<TimeSegment, string> = { hours, minutes }
  return joinWithLiterals(
    format.order.map((segment) => tokens[segment]),
    format.literals,
  )
}

/** Canonicalize a candidate `'H:mm'`/`'HH:mm'` value, or `null` when invalid. */
function formatTimeValue(value: string): string | null {
  const segments = value.split(':')
  if (segments.length !== 2) return null
  const [hours, minutes] = segments
  if (!/^\d{1,2}$/.test(hours ?? '') || !/^\d{1,2}$/.test(minutes ?? '')) return null
  const hour = Number(hours)
  const minute = Number(minutes)
  if (hour > 23 || minute > 59) return null
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/** The picker minute step: an integer 1-60, default 1; invalid values fall back. */
function normalizeMinuteStep(step?: number): number {
  if (step == null || !Number.isFinite(step)) return 1
  const normalized = Math.trunc(step)
  if (normalized < 1) return 1
  if (normalized > 60) return 60
  return normalized
}

/**
 * The picker option columns: hours `00-23` and minutes by the step. An
 * off-step current minute stays visible and selected in sorted position.
 */
function timePickerOptions(step: number, current?: string | null): { hours: string[]; minutes: string[] } {
  const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'))
  const normalizedStep = normalizeMinuteStep(step)
  const minutes = Array.from({ length: Math.ceil(60 / normalizedStep) }, (_, index) =>
    String(index * normalizedStep).padStart(2, '0'),
  )
  const currentMinute = current?.split(':')[1]
  if (currentMinute != null && /^\d{2}$/.test(currentMinute) && !minutes.includes(currentMinute)) {
    minutes.push(currentMinute)
    minutes.sort()
  }
  return { hours, minutes }
}

export {
  defaultTimeFormat,
  formatTimeForInput,
  formatTimeValue,
  isTimeTextComplete,
  maskTimeDigits,
  normalizeMinuteStep,
  parseMaskedTime,
  resolveTimeInputFormat,
  timePickerOptions,
}
export type { TimeFormat, TimeSegment }
