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
    expect(resolveDateFormat('en-US')).toEqual({
      order: ['month', 'day', 'year'],
      separator: '/',
      pattern: 'MM/DD/YYYY',
      literals: ['/', '/'],
    })
    expect(resolveDateFormat('ru-RU')).toEqual({
      order: ['day', 'month', 'year'],
      separator: '.',
      pattern: 'DD.MM.YYYY',
      literals: ['.', '.'],
    })
    expect(resolveDateFormat('de-DE')).toEqual({
      order: ['day', 'month', 'year'],
      separator: '.',
      pattern: 'DD.MM.YYYY',
      literals: ['.', '.'],
    })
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
  it('builds the format from an explicit mask in any token order and varied separators', () => {
    expect(resolveDateInputFormat('DD.MM.YYYY', 'en-US')).toEqual({
      order: ['day', 'month', 'year'],
      separator: '.',
      pattern: 'DD.MM.YYYY',
      literals: ['.', '.'],
    })
    expect(resolveDateInputFormat('YYYY-MM-DD', 'en-US')?.order).toEqual(['year', 'month', 'day'])
    expect(resolveDateInputFormat('MM/DD/YYYY', 'ru-RU')?.order).toEqual(['month', 'day', 'year'])
    expect(resolveDateInputFormat('DD.MM-YYYY', 'en-US')?.literals).toEqual(['.', '-'])
  })

  it('supports empty separators between tokens', () => {
    const format = resolveDateInputFormat('DDMMYYYY', 'en-US')
    expect(format?.literals).toEqual(['', ''])
    expect(isDateTextComplete('20122026', format!)).toBe(true)
    expect(maskDateDigits('20122026', format!)).toBe('20122026')
    expect(parseMaskedDate('20122026', format!)?.getDate()).toBe(20)
  })

  it('falls back to the locale format for malformed masks', () => {
    for (const mask of ['DDxMMxYYYY', 'DD1MMYYYY', 'dd.mm.yyyy', 'DD.MM', 'YYMMDD']) {
      expect(resolveDateInputFormat(mask, 'ru-RU')).toEqual(resolveDateFormat('ru-RU'))
    }
  })

  it('keeps the locale format when omitted and memoizes per mask and locale', () => {
    expect(resolveDateInputFormat(undefined, 'en-US')).toEqual(resolveDateFormat('en-US'))
    expect(resolveDateInputFormat(undefined, 'ru-RU')).toEqual(resolveDateFormat('ru-RU'))
    expect(resolveDateInputFormat('DD.MM.YYYY', 'en-US')).toBe(resolveDateInputFormat('DD.MM.YYYY', 'en-US'))
    expect(resolveDateInputFormat('YYYY-MM-DD', 'en-US')).not.toBe(resolveDateInputFormat('DD.MM.YYYY', 'en-US'))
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

  it('follows the locale order and weaves reordered/varied-separator masks', () => {
    const ru = resolveDateFormat('ru-RU')
    expect(maskDateDigits('20122026', ru)).toBe('20.12.2026')
    const iso = resolveDateInputFormat('YYYY-MM-DD', 'en-US')!
    expect(maskDateDigits('20261231', iso)).toBe('2026-12-31')
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
    expect(maskDateDigits('20122026', varied)).toBe('20.12-2026')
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

  it('honors the mask literals', () => {
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
    expect(isDateTextComplete('20.12-2026', varied)).toBe(true)
    expect(isDateTextComplete('20.12.2026', varied)).toBe(false)
    expect(isDateTextComplete('20-12-2026', varied)).toBe(false)
    expect(isDateTextComplete('20.12-202', varied)).toBe(false)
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

  it('rejects incomplete, out-of-range and impossible dates', () => {
    expect(parseMaskedDate('12/31/202', us)).toBeNull()
    expect(parseMaskedDate('12/31', us)).toBeNull()
    expect(parseMaskedDate('12.31.2026', us)).toBeNull()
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

  it('parses reordered masks by their segment order', () => {
    const iso = resolveDateInputFormat('YYYY-MM-DD', 'en-US')!
    const date = parseMaskedDate('2026-12-31', iso)
    expect(date?.getFullYear()).toBe(2026)
    expect(date?.getMonth()).toBe(11)
    expect(date?.getDate()).toBe(31)
    expect(parseMaskedDate('2026-31-12', iso)).toBeNull()
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
    expect(parseMaskedDate('20.12-2026', varied)?.getMonth()).toBe(11)
    expect(parseMaskedDate('20.12.2026', varied)).toBeNull()
  })

  function dayKeyOf(date: Date | null): string | null {
    return date == null ? null : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  }
})

describe('formatDateForInput', () => {
  it('prints zero-padded segments and keeps years 0-99 four digits wide', () => {
    expect(formatDateForInput(localDate(2026, 11, 31), us)).toBe('12/31/2026')
    expect(formatDateForInput(localDate(2026, 0, 2), us)).toBe('01/02/2026')
    expect(formatDateForInput(localDate(42, 0, 2), us)).toBe('01/02/0042')
  })

  it('prints reordered masks canonically', () => {
    const iso = resolveDateInputFormat('YYYY-MM-DD', 'en-US')!
    expect(formatDateForInput(localDate(2026, 11, 31), iso)).toBe('2026-12-31')
    const varied = resolveDateInputFormat('DD.MM-YYYY', 'en-US')!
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
