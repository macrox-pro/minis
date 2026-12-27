/**
 * Masked 24-hour time entry shared by the time input: fixed `HH:mm` digits,
 * canonical `'HH:mm'` values, and the minute-step option list for the picker.
 */

/** Weave digits into the `HH:mm` mask; extra digits beyond four drop. */
function maskTimeDigits(digits: string): string {
  let rest = digits
  const parts: string[] = []
  for (const length of [2, 2]) {
    if (rest.length === 0) break
    parts.push(rest.slice(0, length))
    rest = rest.slice(length)
  }
  return parts.join(':')
}

/** Parse a complete `HH:mm` text, or `null` unless both segments are in range. */
function parseMaskedTime(text: string): string | null {
  const segments = text.split(':')
  if (segments.length !== 2) return null
  const [hours, minutes] = segments
  if (!/^\d{2}$/.test(hours ?? '') || !/^\d{2}$/.test(minutes ?? '')) return null
  if (Number(hours) > 23 || Number(minutes) > 59) return null
  return `${hours}:${minutes}`
}

/** Whether the text fills the mask shape (still not necessarily in range). */
function isTimeTextComplete(text: string): boolean {
  return /^\d{2}:\d{2}$/.test(text)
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

export { formatTimeValue, isTimeTextComplete, maskTimeDigits, normalizeMinuteStep, parseMaskedTime, timePickerOptions }
