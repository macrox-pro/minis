import { describe, expect, it } from 'vitest'

import {
  nextWheelIndex,
  TIME_PICKER_FALLBACK_ROW_HEIGHT,
  timePickerParts,
  timePickerValue,
  wheelIndexForScrollTop,
  wheelRowHeight,
  wheelScrollTopForIndex,
} from './time-picker'

describe('timePickerParts and timePickerValue', () => {
  it('splits a canonical value into hour and minute strings', () => {
    expect(timePickerParts('09:30')).toEqual({ hours: '09', minutes: '30' })
    expect(timePickerParts('00:00')).toEqual({ hours: '00', minutes: '00' })
    expect(timePickerParts('23:59')).toEqual({ hours: '23', minutes: '59' })
  })

  it('uses the 00/00 placeholder parts when there is no value', () => {
    expect(timePickerParts(null)).toEqual({ hours: '00', minutes: '00' })
  })

  it('joins parts into a canonical HH:mm value', () => {
    expect(timePickerValue('9', '5')).toBe('09:05')
    expect(timePickerValue('23', '59')).toBe('23:59')
    expect(timePickerValue('00', '00')).toBe('00:00')
  })
})

describe('wheelRowHeight', () => {
  it('derives the row height from a three-row scrollport and falls back when unmeasured', () => {
    expect(wheelRowHeight(144)).toBe(48)
    expect(wheelRowHeight(120)).toBe(40)
    expect(wheelRowHeight(0)).toBe(TIME_PICKER_FALLBACK_ROW_HEIGHT)
    expect(wheelRowHeight(-10)).toBe(TIME_PICKER_FALLBACK_ROW_HEIGHT)
    expect(wheelRowHeight(Number.NaN)).toBe(TIME_PICKER_FALLBACK_ROW_HEIGHT)
  })
})

describe('wheelScrollTopForIndex', () => {
  it('centers an option at index times row height', () => {
    expect(wheelScrollTopForIndex(0, 48)).toBe(0)
    expect(wheelScrollTopForIndex(1, 48)).toBe(48)
    expect(wheelScrollTopForIndex(23, 48)).toBe(1104)
    expect(wheelScrollTopForIndex(-3, 48)).toBe(0)
  })
})

describe('wheelIndexForScrollTop', () => {
  it('rounds scrollTop to the nearest option and clamps, handling empty or missing geometry', () => {
    expect(wheelIndexForScrollTop(0, 48, 24)).toBe(0)
    expect(wheelIndexForScrollTop(20, 48, 24)).toBe(0)
    expect(wheelIndexForScrollTop(25, 48, 24)).toBe(1)
    expect(wheelIndexForScrollTop(48 * 7, 48, 24)).toBe(7)
    expect(wheelIndexForScrollTop(48 * 100, 48, 24)).toBe(23)
    expect(wheelIndexForScrollTop(-48, 48, 24)).toBe(0)
    expect(wheelIndexForScrollTop(48, 48, 0)).toBe(0)
    expect(wheelIndexForScrollTop(48, 0, 10)).toBe(1)
    expect(wheelIndexForScrollTop(Number.NaN, 48, 10)).toBe(0)
  })
})

describe('nextWheelIndex', () => {
  const count = 24

  it('moves by one on arrows, five on PageUp/PageDown and jumps to bounds on Home/End', () => {
    expect(nextWheelIndex(5, 'ArrowDown', count)).toBe(6)
    expect(nextWheelIndex(5, 'ArrowUp', count)).toBe(4)
    expect(nextWheelIndex(0, 'ArrowUp', count)).toBe(0)
    expect(nextWheelIndex(23, 'ArrowDown', count)).toBe(23)
    expect(nextWheelIndex(12, 'Home', count)).toBe(0)
    expect(nextWheelIndex(12, 'End', count)).toBe(23)
    expect(nextWheelIndex(12, 'PageDown', count)).toBe(17)
    expect(nextWheelIndex(12, 'PageUp', count)).toBe(7)
    expect(nextWheelIndex(2, 'PageUp', count)).toBe(0)
    expect(nextWheelIndex(21, 'PageDown', count)).toBe(23)
  })

  it('returns null for keys that do not move the wheel and for empty lists', () => {
    expect(nextWheelIndex(3, 'Enter', count)).toBeNull()
    expect(nextWheelIndex(3, 'Tab', count)).toBeNull()
    expect(nextWheelIndex(3, 'ArrowLeft', count)).toBeNull()
    expect(nextWheelIndex(3, 'ArrowDown', 0)).toBeNull()
  })
})
