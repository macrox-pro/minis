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
  it('splits and joins canonical values and uses 00/00 parts for an empty value', () => {
    expect(timePickerParts('09:30')).toEqual({ hours: '09', minutes: '30' })
    expect(timePickerParts('00:00')).toEqual({ hours: '00', minutes: '00' })
    expect(timePickerParts('23:59')).toEqual({ hours: '23', minutes: '59' })
    expect(timePickerParts(null)).toEqual({ hours: '00', minutes: '00' })
    expect(timePickerValue('9', '5')).toBe('09:05')
    expect(timePickerValue('23', '59')).toBe('23:59')
    expect(timePickerValue('00', '00')).toBe('00:00')
  })
})

describe('wheel geometry and keyboard navigation', () => {
  it('derives the row height from three visible rows and falls back when unmeasured', () => {
    expect(wheelRowHeight(144)).toBe(48)
    expect(wheelRowHeight(120)).toBe(40)
    for (const height of [0, -10, Number.NaN]) expect(wheelRowHeight(height)).toBe(TIME_PICKER_FALLBACK_ROW_HEIGHT)
  })

  it('centers an option at index times row height and clamps negative indices', () => {
    expect(wheelScrollTopForIndex(0, 48)).toBe(0)
    expect(wheelScrollTopForIndex(1, 48)).toBe(48)
    expect(wheelScrollTopForIndex(23, 48)).toBe(1104)
    expect(wheelScrollTopForIndex(-3, 48)).toBe(0)
  })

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

  it('moves by arrows, PageUp/PageDown and bounds, returning null for ignored keys or empty lists', () => {
    const count = 24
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
    for (const key of ['Enter', 'Tab', 'ArrowLeft']) expect(nextWheelIndex(3, key, count)).toBeNull()
    expect(nextWheelIndex(3, 'ArrowDown', 0)).toBeNull()
  })
})
