import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  addDays,
  addMonths,
  daysInMonth,
  buildMonthGrid,
  calcDates,
  compareDay,
  dayKey,
  formatDateMedium,
  formatMonthYear,
  formatWeekdayNarrow,
  isSameDay,
  isWithinDay,
  localDate,
  resolveWeekStartsOn,
  startOfDay,
  startOfMonth,
  startOfWeek,
  weekdayOrder,
} from './calendar-date'

/**
 * Probes week info on an instance, never on the prototype: Node 22 exposes the
 * legacy `.weekInfo` accessor (which throws on the prototype) and Node 26
 * exposes the `getWeekInfo()` method instead.
 */
function localeSupportsWeekInfo(): boolean {
  try {
    const locale = new Intl.Locale('en-US') as {
      getWeekInfo?: () => { firstDay?: number }
      weekInfo?: { firstDay?: number }
    }
    const info = typeof locale.getWeekInfo === 'function' ? locale.getWeekInfo() : locale.weekInfo
    return typeof info?.firstDay === 'number'
  } catch {
    return false
  }
}

describe('dayKey', () => {
  it('keys by the local calendar day, not the timestamp', () => {
    expect(dayKey(new Date(2026, 11, 20, 23, 59))).toBe(dayKey(new Date(2026, 11, 20)))
    expect(dayKey(new Date(2026, 11, 20, 23, 30))).not.toBe(dayKey(new Date(2026, 11, 21, 0, 30)))
  })
})

describe('addDays', () => {
  it('crosses month and year boundaries and reaches extreme years', () => {
    expect(dayKey(addDays(new Date(2026, 11, 20), 12))).toBe('2027-0-1')
    expect(dayKey(addDays(new Date(2027, 0, 1), -1))).toBe('2026-11-31')
    expect(dayKey(addDays(new Date(2042, 11, 31), 1))).toBe('2043-0-1')
  })

  it('normalizes to local midnight after adding days', () => {
    const next = addDays(new Date(2026, 5, 14, 15, 30), 1)
    expect(next.getHours()).toBe(0)
    expect(next.getMinutes()).toBe(0)
    expect(dayKey(next)).toBe('2026-5-15')
  })
})

describe('calcDates', () => {
  it('centers odd and even windows on the pivot and handles zero length', () => {
    const pivot = new Date(2027, 0, 1, 15, 30)
    expect(calcDates(pivot, 3)).toEqual([new Date(2026, 11, 31), new Date(2027, 0, 1), new Date(2027, 0, 2)])
    expect(calcDates(pivot, 4).map(dayKey)).toEqual(['2026-11-30', '2026-11-31', '2027-0-1', '2027-0-2'])
    expect(calcDates(pivot, 0)).toEqual([])
  })
})

describe('daysInMonth', () => {
  it('returns the month length including leap years and extreme years', () => {
    expect(daysInMonth(2026, 1)).toBe(28)
    expect(daysInMonth(2024, 1)).toBe(29)
    expect(daysInMonth(1900, 1)).toBe(28)
    expect(daysInMonth(2000, 1)).toBe(29)
    expect(daysInMonth(0, 1)).toBe(29)
    expect(daysInMonth(2026, 11)).toBe(31)
  })
})

describe('addMonths', () => {
  it('clamps the day of month, keeps existing days, and returns local midnight', () => {
    expect(dayKey(addMonths(new Date(2027, 0, 31), 1))).toBe('2027-1-28')
    expect(dayKey(addMonths(new Date(2024, 0, 31), 1))).toBe('2024-1-29')
    expect(dayKey(addMonths(new Date(2027, 2, 31), -1))).toBe('2027-1-28')
    expect(dayKey(addMonths(new Date(2026, 11, 20), 1))).toBe('2027-0-20')
    expect(dayKey(addMonths(new Date(2026, 11, 20), -1))).toBe('2026-10-20')
    expect(dayKey(addMonths(new Date(2026, 11, 20), 12))).toBe('2027-11-20')
    expect(addMonths(new Date(2026, 11, 20, 10, 0), 1).getHours()).toBe(0)
  })
})

describe('startOfDay, startOfMonth, startOfWeek', () => {
  it('normalizes to local boundaries and honors each week start', () => {
    expect(dayKey(startOfDay(new Date(2026, 11, 20, 18, 5)))).toBe('2026-11-20')
    expect(dayKey(startOfMonth(new Date(2026, 11, 20)))).toBe('2026-11-1')
    const sunday = new Date(2026, 11, 20)
    expect(dayKey(startOfWeek(sunday, 1))).toBe('2026-11-14')
    expect(dayKey(startOfWeek(sunday, 0))).toBe('2026-11-20')
    expect(dayKey(startOfWeek(sunday, 6))).toBe('2026-11-19')
    expect(startOfWeek(new Date(2026, 11, 20, 9, 0), 1).getDay()).toBe(1)
  })
})

describe('compareDay, isSameDay, isWithinDay', () => {
  it('compares on the Y-M-D triple ignoring time of day', () => {
    expect(compareDay(new Date(2026, 11, 20, 8, 0), new Date(2026, 11, 20, 23, 0))).toBe(0)
    expect(compareDay(new Date(2027, 0, 1), new Date(2026, 11, 31))).toBe(1)
    expect(compareDay(new Date(2026, 10, 20), new Date(2026, 11, 1))).toBe(-1)
    expect(isSameDay(new Date(2026, 11, 20), new Date(2026, 11, 20, 5, 0))).toBe(true)
    expect(isSameDay(new Date(2026, 11, 20), new Date(2026, 11, 21))).toBe(false)
  })

  it('applies inclusive bounds', () => {
    const min = new Date(2026, 11, 10)
    const max = new Date(2026, 11, 24)
    expect(isWithinDay(new Date(2026, 11, 10), min, max)).toBe(true)
    expect(isWithinDay(new Date(2026, 11, 24), min, max)).toBe(true)
    expect(isWithinDay(new Date(2026, 11, 9), min, max)).toBe(false)
    expect(isWithinDay(new Date(2026, 11, 25), min, max)).toBe(false)
    expect(isWithinDay(new Date(2026, 0, 1), undefined, max)).toBe(true)
    expect(isWithinDay(new Date(2027, 0, 1), min, undefined)).toBe(true)
  })
})

describe('buildMonthGrid', () => {
  it('renders the weeks a month spans across 4-6 rows, week starts, and year boundaries', () => {
    const cases = [
      [new Date(2027, 1, 10), 1, 4, 0, 0, '2027-1-1', '2027-1-28'],
      [new Date(2026, 1, 15), 1, 5, 6, 1, '2026-1-1', '2026-1-28'],
      [new Date(2026, 7, 9), 1, 6, 5, 6, '2026-7-1', '2026-7-31'],
      [new Date(2026, 1, 15), 0, 4, 0, 0, '2026-1-1', '2026-1-28'],
      [new Date(2026, 11, 31), 1, 5, 1, 3, '2026-11-1', '2026-11-31'],
    ] as const
    for (const [view, weekStartsOn, rowCount, leading, trailing, first, last] of cases) {
      const rows = buildMonthGrid(view, weekStartsOn)
      const flat = rows.flat()
      expect(rows).toHaveLength(rowCount)
      expect(rows.every((row) => row.length === 7)).toBe(true)
      expect(flat.slice(0, leading).every((day) => day == null)).toBe(true)
      expect(trailing === 0 || flat.slice(-trailing).every((day) => day == null)).toBe(true)
      const days = flat.filter((day) => day != null)
      expect(days).toHaveLength(Number(last.split('-')[2]))
      expect(dayKey(days[0]!)).toBe(first)
      expect(dayKey(days.at(-1)!)).toBe(last)
      expect(days.every((day) => day.getMonth() === view.getMonth())).toBe(true)
    }
  })
})

describe('weekdayOrder', () => {
  it('rotates from the first day of the week', () => {
    expect(weekdayOrder(1)).toEqual([1, 2, 3, 4, 5, 6, 0])
    expect(weekdayOrder(0)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(weekdayOrder(6)).toEqual([6, 0, 1, 2, 3, 4, 5])
  })
})

describe('resolveWeekStartsOn', () => {
  it('the explicit value wins', () => {
    expect(resolveWeekStartsOn('en-US', 1)).toBe(1)
    expect(resolveWeekStartsOn('ru-RU', 0)).toBe(0)
    expect(resolveWeekStartsOn(undefined, 3)).toBe(3)
  })

  it('derives the first day from the locale or falls back to Monday without week info', () => {
    if (localeSupportsWeekInfo()) {
      expect(resolveWeekStartsOn('en-US')).toBe(0)
      expect(resolveWeekStartsOn('ru-RU')).toBe(1)
      expect(resolveWeekStartsOn('de-DE')).toBe(1)
    } else {
      expect(resolveWeekStartsOn('en-US')).toBe(1)
      expect(resolveWeekStartsOn(undefined)).toBe(1)
    }
  })

  it('falls back deterministically for invalid tags without throwing', () => {
    expect(resolveWeekStartsOn('xx-YY-ZZ')).toBe(resolveWeekStartsOn(undefined))
    expect([0, 1, 2, 3, 4, 5, 6]).toContain(resolveWeekStartsOn('xx-YY-ZZ'))
  })
})

describe('formatters', () => {
  it('formats localized labels', () => {
    expect(formatMonthYear(new Date(2026, 11, 20), 'en-US')).toBe('December 2026')
    expect(formatMonthYear(new Date(2026, 11, 20), 'ru-RU')).toContain('декабрь')
    expect(formatWeekdayNarrow(new Date(2026, 11, 20), 'en-US')).toBe('S')
    expect(formatDateMedium(new Date(2026, 11, 20), 'en-US')).toBe('Dec 20, 2026')
  })

  it('falls back to the runtime locale for invalid tags and when none is given', () => {
    expect(() => formatMonthYear(new Date(2026, 11, 20), 'xx-YY-ZZ')).not.toThrow()
    expect(formatMonthYear(new Date(2026, 11, 20), 'xx-YY-ZZ').length).toBeGreaterThan(0)
    expect(formatMonthYear(new Date(2026, 11, 20)).length).toBeGreaterThan(0)
  })
})

describe('formatter cache', () => {
  async function trackFormatters() {
    vi.resetModules()
    const calendarDate = await import('./calendar-date')
    const constructor = vi.spyOn(Intl, 'DateTimeFormat')
    return { calendarDate, constructor }
  }

  afterEach(() => vi.restoreAllMocks())

  it('constructs one formatter per locale and options across repeated day renders', async () => {
    const { calendarDate, constructor } = await trackFormatters()
    const date = new Date(2026, 11, 20)
    const formatters = [
      calendarDate.formatWeekdayNarrow,
      calendarDate.formatWeekdayLong,
      calendarDate.formatMonthYear,
      calendarDate.formatDateMedium,
      calendarDate.formatDateFull,
    ]
    for (let day = 0; day < 42; day += 1) {
      const renderedDay = addDays(date, day)
      for (const format of formatters) format(renderedDay, 'en-US')
    }
    expect(constructor).toHaveBeenCalledTimes(5)

    const englishMonth = calendarDate.formatMonthYear(date, 'en-US')
    expect(calendarDate.formatMonthYear(date, 'fr-FR')).toBe('décembre 2026')
    expect(calendarDate.formatMonthYear(date, 'en-US')).toBe(englishMonth)
    expect(() => calendarDate.formatMonthYear(new Date(NaN), 'en-US')).toThrow(RangeError)
    expect(constructor).toHaveBeenCalledTimes(6)
  })

  it('reuses the runtime formatter for malformed and omitted locales', async () => {
    const { calendarDate, constructor } = await trackFormatters()
    const date = new Date(2026, 11, 20)
    const malformed = 'en_US'
    const fallback = calendarDate.formatDateFull(date, malformed)
    expect(constructor).toHaveBeenNthCalledWith(1, malformed, { dateStyle: 'full' })
    expect(constructor).toHaveBeenNthCalledWith(2, undefined, { dateStyle: 'full' })
    expect(calendarDate.formatDateFull(date)).toBe(fallback)
    expect(calendarDate.formatDateFull(date, malformed)).toBe(fallback)
    expect(constructor).toHaveBeenCalledTimes(2)
  })

  it('evicts the oldest locale and options entry when the cache fills', async () => {
    const { calendarDate, constructor } = await trackFormatters()
    const date = new Date(2026, 11, 20)
    for (let index = 0; index < 65; index += 1) {
      calendarDate.formatDateFull(date, `en-US-x-test-${index}`)
    }
    expect(constructor).toHaveBeenCalledTimes(65)

    calendarDate.formatDateFull(date, 'en-US-x-test-64')
    expect(constructor).toHaveBeenCalledTimes(65)
    calendarDate.formatDateFull(date, 'en-US-x-test-0')
    calendarDate.formatDateFull(date, 'en-US-x-test-0')
    expect(constructor).toHaveBeenCalledTimes(66)
  })
})

describe('localDate', () => {
  it('keeps years 0-99 verbatim at local midnight and normalizes month overflow', () => {
    expect(localDate(42, 11, 31).getFullYear()).toBe(42)
    expect(localDate(0, 0, 1).getFullYear()).toBe(0)
    expect(localDate(99, 6, 15).getFullYear()).toBe(99)
    expect(localDate(42, 11, 31).getHours()).toBe(0)
    expect(dayKey(localDate(2026, 12, 1))).toBe('2027-0-1')
    expect(dayKey(localDate(2027, -1, 1))).toBe('2026-11-1')
  })
})

describe('century safety (years 0-99)', () => {
  it('startOfMonth, addDays, and addMonths keep years 0-99 without remapping the century', () => {
    for (const year of [0, 1, 42, 99, 100, 1900, 2026]) {
      expect(dayKey(startOfMonth(localDate(year, 11, 20)))).toBe(`${year}-11-1`)
      expect(addMonths(localDate(year, 11, 20), 1).getFullYear()).toBe(year + 1)
      expect(addMonths(localDate(year, 0, 20), -1).getFullYear()).toBe(year - 1)
    }
    expect(dayKey(addMonths(localDate(42, 11, 20), 1))).toBe('43-0-20')
    expect(dayKey(addMonths(localDate(42, 0, 20), -1))).toBe('41-11-20')
    expect(dayKey(addMonths(localDate(42, 0, 31), 1))).toBe('42-1-28')
    expect(dayKey(addDays(localDate(42, 11, 31), 1))).toBe('43-0-1')
    expect(dayKey(addDays(localDate(42, 0, 1), -1))).toBe('41-11-31')
  })

  it('buildMonthGrid renders the year-42 month', () => {
    const rows = buildMonthGrid(localDate(42, 11, 14), 1)
    expect(rows.length).toBeGreaterThanOrEqual(4)
    expect(rows.length).toBeLessThanOrEqual(6)
    const days = rows.flat().filter((day) => day != null)
    expect(dayKey(days[0]!)).toBe('42-11-1')
    expect(dayKey(days.at(-1)!)).toBe('42-11-31')
    expect(days.every((day) => day.getFullYear() === 42)).toBe(true)
  })
})
