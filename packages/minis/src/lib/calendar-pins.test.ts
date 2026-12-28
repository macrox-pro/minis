import { describe, expect, it } from 'vitest'

import { dayKey, localDate } from './calendar-date'
import { buildPinIndex, dayTypeIndicatorStyle, pinColor, type Pin } from './calendar-pins'

describe('buildPinIndex', () => {
  it('indexes a bare Date and a typed pin', () => {
    const pins: Pin[] = [localDate(2026, 11, 25), { date: localDate(2026, 11, 31), type: 'holiday' }]
    const index = buildPinIndex(pins)
    expect(index.get(dayKey(localDate(2026, 11, 25)))).toBe('default')
    expect(index.get(dayKey(localDate(2026, 11, 31)))).toBe('holiday')
  })

  it('keeps the last entry per local day', () => {
    const pins: Pin[] = [
      { date: localDate(2026, 11, 20), type: 'first' },
      // The multi-argument constructor is safe here: year 2026 never remaps.
      { date: new Date(2026, 11, 20, 12), type: 'second' },
      localDate(2026, 11, 20),
    ]
    expect(buildPinIndex(pins).get(dayKey(localDate(2026, 11, 20)))).toBe('default')
  })

  it('is time-of-day independent and returns an empty index for nothing', () => {
    expect(buildPinIndex(undefined).size).toBe(0)
    expect(buildPinIndex(null).size).toBe(0)
    expect(buildPinIndex([]).size).toBe(0)
    const morning = new Date(2026, 0, 2, 8, 0)
    const evening = new Date(2026, 0, 2, 22, 30)
    expect(buildPinIndex([morning]).get(dayKey(evening))).toBe('default')
  })
})

describe('pinColor', () => {
  const pinTypes = { holiday: { color: 'var(--minis-destructive)' }, default: { color: 'var(--minis-primary)' } }

  it('resolves the typed color, then default, then none', () => {
    expect(pinColor(pinTypes, 'holiday')).toBe('var(--minis-destructive)')
    expect(pinColor(pinTypes, 'birthday')).toBe('var(--minis-primary)')
    expect(pinColor(undefined, 'default')).toBeUndefined()
    expect(pinColor({ holiday: { color: 'red' } }, 'other')).toBeUndefined()
  })
})

describe('dayTypeIndicatorStyle', () => {
  const typed = { color: 'var(--minis-destructive)', background: 'var(--minis-secondary-background)' }

  it('applies both colors to an unselected day', () => {
    expect(dayTypeIndicatorStyle(typed, false, false)).toEqual({
      color: 'var(--minis-destructive)',
      backgroundColor: 'var(--minis-secondary-background)',
    })
    expect(dayTypeIndicatorStyle({ color: 'red' }, false, false)).toEqual({ color: 'red', backgroundColor: undefined })
    expect(dayTypeIndicatorStyle({ background: 'blue' }, false, false)).toEqual({
      color: undefined,
      backgroundColor: 'blue',
    })
  })

  it('ignores day types on a primary-filled day', () => {
    expect(dayTypeIndicatorStyle(typed, true, false)).toBeUndefined()
    expect(dayTypeIndicatorStyle(typed, true, true)).toBeUndefined()
  })

  it('keeps only the text color on the range middle', () => {
    expect(dayTypeIndicatorStyle(typed, false, true)).toEqual({
      color: 'var(--minis-destructive)',
      backgroundColor: undefined,
    })
    expect(dayTypeIndicatorStyle({ background: 'blue' }, false, true)).toBeUndefined()
  })

  it('resolves to nothing without a type style', () => {
    expect(dayTypeIndicatorStyle(undefined, false, false)).toBeUndefined()
    expect(dayTypeIndicatorStyle({}, false, false)).toBeUndefined()
    expect(dayTypeIndicatorStyle({}, false, true)).toBeUndefined()
  })
})
