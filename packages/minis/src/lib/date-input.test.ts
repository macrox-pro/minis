import { describe, expect, it } from 'vitest'

import { localDate } from './calendar-date'
import {
  formatDateForInput,
  isDateAllowed,
  isDateTextComplete,
  maskDateDigits,
  parseMaskedDate,
  resolveDateFormat,
  type DateFormat,
} from './date-input'

// The deterministic fallback format (US `MM/DD/YYYY`) keeps the masking tests
// independent of the runtime locale.
const us: DateFormat = { order: ['month', 'day', 'year'], separator: '/', pattern: 'MM/DD/YYYY' }

describe('resolveDateFormat', () => {
  it('derives the US month-first order with a slash separator', () => {
    expect(resolveDateFormat('en-US')).toEqual({
      order: ['month', 'day', 'year'],
      separator: '/',
      pattern: 'MM/DD/YYYY',
    })
  })

  it('derives the Russian and German day-first order with dot separators', () => {
    expect(resolveDateFormat('ru-RU')).toEqual({
      order: ['day', 'month', 'year'],
      separator: '.',
      pattern: 'DD.MM.YYYY',
    })
    expect(resolveDateFormat('de-DE')).toEqual({
      order: ['day', 'month', 'year'],
      separator: '.',
      pattern: 'DD.MM.YYYY',
    })
  })

  it('falls back from an invalid tag to the runtime locale resolution', () => {
    expect(resolveDateFormat('not-a-locale')).toEqual(resolveDateFormat(undefined))
    const runtime = resolveDateFormat(undefined)
    expect(new Set(runtime.order)).toEqual(new Set(['day', 'month', 'year']))
    const tokens: Record<string, string> = { day: 'DD', month: 'MM', year: 'YYYY' }
    expect(runtime.pattern).toBe(runtime.order.map((segment) => tokens[segment]).join(runtime.separator))
    expect(runtime.separator).not.toBe('')
  })

  it('memoizes per locale', () => {
    expect(resolveDateFormat('en-US')).toBe(resolveDateFormat('en-US'))
  })
})

describe('maskDateDigits', () => {
  it('inserts separators as segments fill and caps each segment', () => {
    expect(maskDateDigits('', us)).toBe('')
    expect(maskDateDigits('1', us)).toBe('1')
    expect(maskDateDigits('12', us)).toBe('12')
    expect(maskDateDigits('123', us)).toBe('12/3')
    expect(maskDateDigits('1230', us)).toBe('12/30')
    expect(maskDateDigits('12312026', us)).toBe('12/31/2026')
    expect(maskDateDigits('123120269', us)).toBe('12/31/2026')
  })

  it('follows the locale segment order', () => {
    const ru = resolveDateFormat('ru-RU')
    expect(maskDateDigits('20122026', ru)).toBe('20.12.2026')
  })
})

describe('isDateTextComplete', () => {
  it('requires every segment at full digit length', () => {
    expect(isDateTextComplete('12/31/2026', us)).toBe(true)
    expect(isDateTextComplete('12/31/202', us)).toBe(false)
    expect(isDateTextComplete('12/3/2026', us)).toBe(false)
    expect(isDateTextComplete('12/31', us)).toBe(false)
    expect(isDateTextComplete('', us)).toBe(false)
    expect(isDateTextComplete('12/31/20a6', us)).toBe(false)
  })
})

describe('parseMaskedDate', () => {
  it('parses a complete valid date to local midnight', () => {
    const date = parseMaskedDate('12/31/2026', us)
    expect(date).not.toBeNull()
    expect(date?.getHours()).toBe(0)
    expect(date?.getFullYear()).toBe(2026)
    expect(date?.getMonth()).toBe(11)
    expect(date?.getDate()).toBe(31)
  })

  it('rejects incomplete text', () => {
    expect(parseMaskedDate('12/31/202', us)).toBeNull()
    expect(parseMaskedDate('12/31', us)).toBeNull()
    expect(parseMaskedDate('12.31.2026', us)).toBeNull()
  })

  it('rejects out-of-range months and month-length days', () => {
    expect(parseMaskedDate('13/01/2026', us)).toBeNull()
    expect(parseMaskedDate('00/10/2026', us)).toBeNull()
    expect(parseMaskedDate('02/31/2026', us)).toBeNull()
    expect(parseMaskedDate('04/31/2026', us)).toBeNull()
    expect(parseMaskedDate('00/00/0000', us)).toBeNull()
  })

  it('validates leap years strictly', () => {
    expect(dayKeyOf(parseMaskedDate('02/29/2024', us))).toBe(dayKeyOf(localDate(2024, 1, 29)))
    expect(parseMaskedDate('02/29/2023', us)).toBeNull()
    expect(parseMaskedDate('02/29/1900', us)).toBeNull()
    expect(parseMaskedDate('02/29/2000', us)).not.toBeNull()
  })

  it('keeps years 0-99 verbatim (century safety)', () => {
    const date = parseMaskedDate('01/02/0042', us)
    expect(date?.getFullYear()).toBe(42)
    expect(date?.getMonth()).toBe(0)
    expect(date?.getDate()).toBe(2)
  })

  function dayKeyOf(date: Date | null): string | null {
    return date == null ? null : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  }
})

describe('formatDateForInput', () => {
  it('prints zero-padded segments in the format order', () => {
    expect(formatDateForInput(localDate(2026, 11, 31), us)).toBe('12/31/2026')
    expect(formatDateForInput(localDate(2026, 0, 2), us)).toBe('01/02/2026')
  })

  it('keeps years 0-99 four digits wide', () => {
    expect(formatDateForInput(localDate(42, 0, 2), us)).toBe('01/02/0042')
  })
})

describe('isDateAllowed', () => {
  const day = localDate(2026, 5, 15)

  it('applies inclusive bounds', () => {
    expect(isDateAllowed(day, {})).toBe(true)
    expect(isDateAllowed(day, { minDate: day })).toBe(true)
    expect(isDateAllowed(day, { maxDate: day })).toBe(true)
    expect(isDateAllowed(day, { minDate: localDate(2026, 5, 16) })).toBe(false)
    expect(isDateAllowed(day, { maxDate: localDate(2026, 5, 14) })).toBe(false)
  })

  it('applies the predicate after the bounds', () => {
    expect(isDateAllowed(day, { isDateDisabled: () => true })).toBe(false)
    expect(isDateAllowed(day, { minDate: localDate(2026, 5, 16), isDateDisabled: () => false })).toBe(false)
    expect(isDateAllowed(day, { isDateDisabled: (value) => value.getDate() === 16 })).toBe(true)
  })
})
