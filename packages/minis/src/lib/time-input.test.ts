import { describe, expect, it } from 'vitest'

import {
  formatTimeValue,
  isTimeTextComplete,
  maskTimeDigits,
  normalizeMinuteStep,
  parseMaskedTime,
  timePickerOptions,
} from './time-input'

describe('maskTimeDigits', () => {
  it('inserts the colon after the hour and caps four digits', () => {
    expect(maskTimeDigits('')).toBe('')
    expect(maskTimeDigits('9')).toBe('9')
    expect(maskTimeDigits('09')).toBe('09')
    expect(maskTimeDigits('093')).toBe('09:3')
    expect(maskTimeDigits('0930')).toBe('09:30')
    expect(maskTimeDigits('09305')).toBe('09:30')
  })
})

describe('isTimeTextComplete', () => {
  it('requires the two-digit two-segment shape', () => {
    expect(isTimeTextComplete('09:30')).toBe(true)
    expect(isTimeTextComplete('9:30')).toBe(false)
    expect(isTimeTextComplete('09:3')).toBe(false)
    expect(isTimeTextComplete('0930')).toBe(false)
    expect(isTimeTextComplete('')).toBe(false)
  })
})

describe('parseMaskedTime', () => {
  it('parses complete in-range times canonically', () => {
    expect(parseMaskedTime('00:00')).toBe('00:00')
    expect(parseMaskedTime('23:59')).toBe('23:59')
    expect(parseMaskedTime('09:05')).toBe('09:05')
  })

  it('rejects incomplete text', () => {
    expect(parseMaskedTime('9:30')).toBeNull()
    expect(parseMaskedTime('09:3')).toBeNull()
    expect(parseMaskedTime('0930')).toBeNull()
    expect(parseMaskedTime('')).toBeNull()
  })

  it('rejects out-of-range hours and minutes', () => {
    expect(parseMaskedTime('24:00')).toBeNull()
    expect(parseMaskedTime('99:99')).toBeNull()
    expect(parseMaskedTime('12:60')).toBeNull()
  })
})

describe('formatTimeValue', () => {
  it('canonicalizes padded and single-digit candidates', () => {
    expect(formatTimeValue('9:05')).toBe('09:05')
    expect(formatTimeValue('23:59')).toBe('23:59')
    expect(formatTimeValue('00:00')).toBe('00:00')
  })

  it('rejects malformed or out-of-range values', () => {
    expect(formatTimeValue('24:00')).toBeNull()
    expect(formatTimeValue('12:60')).toBeNull()
    expect(formatTimeValue('ab:cd')).toBeNull()
    expect(formatTimeValue('12')).toBeNull()
    expect(formatTimeValue('')).toBeNull()
  })
})

describe('normalizeMinuteStep', () => {
  it('defaults to 1 and clamps to integers 1-60', () => {
    expect(normalizeMinuteStep(undefined)).toBe(1)
    expect(normalizeMinuteStep(15)).toBe(15)
    expect(normalizeMinuteStep(0)).toBe(1)
    expect(normalizeMinuteStep(-5)).toBe(1)
    expect(normalizeMinuteStep(61)).toBe(60)
    expect(normalizeMinuteStep(7.9)).toBe(7)
    expect(normalizeMinuteStep(Number.NaN)).toBe(1)
    expect(normalizeMinuteStep(Number.POSITIVE_INFINITY)).toBe(1)
  })
})

describe('timePickerOptions', () => {
  it('lists all 24 hours', () => {
    const { hours } = timePickerOptions(15)
    expect(hours).toHaveLength(24)
    expect(hours[0]).toBe('00')
    expect(hours[23]).toBe('23')
  })

  it('sizes the minute list by the step', () => {
    expect(timePickerOptions(15).minutes).toEqual(['00', '15', '30', '45'])
    expect(timePickerOptions(1).minutes).toHaveLength(60)
    expect(timePickerOptions(20).minutes).toEqual(['00', '20', '40'])
    expect(timePickerOptions(60).minutes).toEqual(['00'])
  })

  it('keeps an off-step current minute visible in sorted position', () => {
    expect(timePickerOptions(15, '09:07').minutes).toEqual(['00', '07', '15', '30', '45'])
    expect(timePickerOptions(15, '09:15').minutes).toEqual(['00', '15', '30', '45'])
    expect(timePickerOptions(15, null).minutes).toEqual(['00', '15', '30', '45'])
  })
})
