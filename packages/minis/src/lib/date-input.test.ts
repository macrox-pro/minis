import { describe, expect, it } from 'vitest'

import { localDate } from './calendar-date'
import {
  formatDateForInput,
  isDateAllowed,
  isDateTextComplete,
  maskDateDigits,
  parseMaskedDate,
  resolveDateFormat,
  resolveDateInputFormat,
  type DateFormat,
} from './date-input'

// The deterministic fallback format (US `MM/DD/YYYY`) keeps the masking tests
// independent of the runtime locale.
const us: DateFormat = {
  order: ['month', 'day', 'year'],
  separator: '/',
  pattern: 'MM/DD/YYYY',
  literals: ['/', '/'],
}

describe('resolveDateFormat', () => {
  it('derives the US month-first and Russian/German day-first orders', () => {
    const ru: DateFormat = {
      order: ['day', 'month', 'year'],
      separator: '.',
      pattern: 'DD.MM.YYYY',
      literals: ['.', '.'],
    }
    expect(resolveDateFormat('en-US')).toEqual(us)
    expect(resolveDateFormat('ru-RU')).toEqual(ru)
    expect(resolveDateFormat('de-DE')).toEqual(ru)
  })

  it('falls back from an invalid tag to the runtime locale and memoizes per locale', () => {
    expect(resolveDateFormat('not-a-locale')).toEqual(resolveDateFormat(undefined))
    const runtime = resolveDateFormat(undefined)
    expect(new Set(runtime.order)).toEqual(new Set(['day', 'month', 'year']))
    const tokens: Record<string, string> = { day: 'DD', month: 'MM', year: 'YYYY' }
    expect(runtime.pattern).toBe(runtime.order.map((segment) => tokens[segment]).join(runtime.separator))
    expect(runtime.separator).not.toBe('')
    expect(resolveDateFormat('en-US')).toBe(resolveDateFormat('en-US'))
  })
})

describe('resolveDateInputFormat', () => {
  it('builds explicit masks in any token order and separator and round-trips dates', () => {
    const cases = [
      ['DD.MM.YYYY', ['day', 'month', 'year'], '.', 'DD.MM.YYYY', ['.', '.'], '20122026', '20.12.2026'],
      ['YYYY-MM-DD', ['year', 'month', 'day'], '-', 'YYYY-MM-DD', ['-', '-'], '20261231', '2026-12-31'],
      ['MM/DD/YYYY', ['month', 'day', 'year'], '/', 'MM/DD/YYYY', ['/', '/'], '12312026', '12/31/2026'],
      ['DD.MM-YYYY', ['day', 'month', 'year'], '.', 'DD.MM-YYYY', ['.', '-'], '20122026', '20.12-2026'],
      ['DDMMYYYY', ['day', 'month', 'year'], '', 'DDMMYYYY', ['', ''], '20122026', '20122026'],
    ] as const
    for (const [mask, order, separator, pattern, literals, digits, masked] of cases) {
      const format: DateFormat = { order, separator, pattern, literals }
      expect(resolveDateInputFormat(mask, 'en-US')).toEqual(format)
      expect(maskDateDigits(digits, format)).toBe(masked)
      expect(isDateTextComplete(masked, format)).toBe(true)
      const parsed = parseMaskedDate(masked, format)
      expect(parsed?.getFullYear()).toBe(2026)
      expect(parsed?.getMonth()).toBe(11)
    }
  })

  it('falls back to the locale format for malformed or omitted masks and memoizes per locale', () => {
    for (const mask of ['DDxMMxYYYY', 'DD1MMYYYY', 'dd.mm.yyyy', 'DD.MM', 'YYMMDD']) {
      expect(resolveDateInputFormat(mask, 'ru-RU')).toEqual(resolveDateFormat('ru-RU'))
    }
    expect(resolveDateInputFormat(undefined, 'en-US')).toEqual(resolveDateFormat('en-US'))
    expect(resolveDateInputFormat(undefined, 'ru-RU')).toEqual(resolveDateFormat('ru-RU'))
    expect(resolveDateInputFormat('DD.MM.YYYY', 'en-US')).toBe(resolveDateInputFormat('DD.MM.YYYY', 'en-US'))
    expect(resolveDateInputFormat('YYYY-MM-DD', 'en-US')).not.toBe(resolveDateInputFormat('DD.MM.YYYY', 'en-US'))
  })
})

describe('maskDateDigits', () => {
  it('inserts separators as segments fill and caps extra digits', () => {
    expect(maskDateDigits('', us)).toBe('')
    expect(maskDateDigits('1', us)).toBe('1')
    expect(maskDateDigits('12', us)).toBe('12')
    expect(maskDateDigits('123', us)).toBe('12/3')
    expect(maskDateDigits('1230', us)).toBe('12/30')
    expect(maskDateDigits('12312026', us)).toBe('12/31/2026')
    expect(maskDateDigits('123120269', us)).toBe('12/31/2026')
  })
})

describe('isDateTextComplete', () => {
  it('requires every segment at full digit length and honors mask literals', () => {
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
    expect(isDateTextComplete('12/31/2026', us)).toBe(true)
    for (const text of ['12/31/202', '12/3/2026', '12/31', '', '12/31/20a6']) {
      expect(isDateTextComplete(text, us)).toBe(false)
    }
    expect(isDateTextComplete('20.12-2026', varied)).toBe(true)
    for (const text of ['20.12.2026', '20-12-2026', '20.12-202']) {
      expect(isDateTextComplete(text, varied)).toBe(false)
    }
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

  it('rejects incomplete, out-of-range, impossible dates and mask mismatches', () => {
    const iso = resolveDateInputFormat('YYYY-MM-DD', 'en-US')!
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
    const invalid = [
      '12/31/202',
      '12/31',
      '12.31.2026',
      '13/01/2026',
      '00/10/2026',
      '02/31/2026',
      '04/31/2026',
      '00/00/0000',
    ]
    for (const text of invalid) expect(parseMaskedDate(text, us)).toBeNull()
    expect(parseMaskedDate('2026-31-12', iso)).toBeNull()
    expect(parseMaskedDate('20.12.2026', varied)).toBeNull()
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
  it('prints zero-padded segments, keeps years 0-99 four digits wide, and follows reordered masks', () => {
    const iso = resolveDateInputFormat('YYYY-MM-DD', 'en-US')!
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
    expect(formatDateForInput(localDate(2026, 11, 31), us)).toBe('12/31/2026')
    expect(formatDateForInput(localDate(2026, 0, 2), us)).toBe('01/02/2026')
    expect(formatDateForInput(localDate(42, 0, 2), us)).toBe('01/02/0042')
    expect(formatDateForInput(localDate(2026, 11, 31), iso)).toBe('2026-12-31')
    expect(formatDateForInput(localDate(2026, 11, 31), varied)).toBe('31.12-2026')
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
