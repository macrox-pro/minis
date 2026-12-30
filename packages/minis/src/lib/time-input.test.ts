import { describe, expect, it } from 'vitest'

import {
  defaultTimeFormat,
  formatTimeForInput,
  formatTimeValue,
  isTimeTextComplete,
  maskTimeDigits,
  normalizeMinuteStep,
  parseMaskedTime,
  resolveTimeInputFormat,
  timePickerOptions,
} from './time-input'

describe('resolveTimeInputFormat', () => {
  it('builds explicit masks in any order and falls back to HH:mm when omitted or malformed', () => {
    for (const [mask, expected] of [
      ['HH.mm', { order: ['hours', 'minutes'], literals: ['.'], pattern: 'HH.mm' }],
      ['mm-HH', { order: ['minutes', 'hours'], literals: ['-'], pattern: 'mm-HH' }],
      ['HH mm', { order: ['hours', 'minutes'], literals: [' '], pattern: 'HH mm' }],
      ['HHmm', { order: ['hours', 'minutes'], literals: [''], pattern: 'HHmm' }],
    ] as const) {
      expect(resolveTimeInputFormat(mask)).toEqual(expected)
    }
    expect(resolveTimeInputFormat(undefined)).toEqual(defaultTimeFormat)
    for (const mask of ['hh:mm', 'HH:MM', 'HHxmm', 'HH2mm', 'HH', 'mm:mm:mm', '-HH:mm', 'HH:mm-', '']) {
      expect(resolveTimeInputFormat(mask)).toEqual(defaultTimeFormat)
    }
  })
})

describe('masked time entry and parsing', () => {
  it('inserts separators, caps four digits, and weaves custom masks by segment order', () => {
    expect(maskTimeDigits('')).toBe('')
    expect(maskTimeDigits('9')).toBe('9')
    expect(maskTimeDigits('09')).toBe('09')
    expect(maskTimeDigits('093')).toBe('09:3')
    expect(maskTimeDigits('0930')).toBe('09:30')
    expect(maskTimeDigits('09305')).toBe('09:30')
    expect(maskTimeDigits('0930', resolveTimeInputFormat('HH.mm'))).toBe('09.30')
    expect(maskTimeDigits('3009', resolveTimeInputFormat('mm-HH'))).toBe('30-09')
    expect(maskTimeDigits('3009', resolveTimeInputFormat('HHmm'))).toBe('3009')
  })

  it('requires the two-digit two-segment shape', () => {
    expect(isTimeTextComplete('09:30')).toBe(true)
    for (const text of ['9:30', '09:3', '0930', '']) expect(isTimeTextComplete(text)).toBe(false)
  })

  it('parses in-range times canonically and rejects incomplete or out-of-range ones', () => {
    expect(parseMaskedTime('00:00')).toBe('00:00')
    expect(parseMaskedTime('23:59')).toBe('23:59')
    expect(parseMaskedTime('09:05')).toBe('09:05')
    for (const text of ['9:30', '09:3', '0930', '', '24:00', '99:99', '12:60']) {
      expect(parseMaskedTime(text)).toBeNull()
    }
  })

  it('parses custom masks and enforces the same bounds per segment', () => {
    const dot = resolveTimeInputFormat('HH.mm')
    const reversed = resolveTimeInputFormat('mm-HH')
    const compact = resolveTimeInputFormat('HHmm')
    expect(parseMaskedTime('09.30', dot)).toBe('09:30')
    expect(parseMaskedTime('30-09', reversed)).toBe('09:30')
    expect(parseMaskedTime('0930', compact)).toBe('09:30')
    expect(parseMaskedTime('24.00', dot)).toBeNull()
    expect(parseMaskedTime('60-09', reversed)).toBeNull()
    expect(parseMaskedTime('09.60', dot)).toBeNull()
    expect(parseMaskedTime('09:30', dot)).toBeNull()
  })
})

describe('time formatting', () => {
  it('prints the canonical value in the format order', () => {
    expect(formatTimeForInput('09:30', defaultTimeFormat)).toBe('09:30')
    expect(formatTimeForInput('09:30', resolveTimeInputFormat('HH.mm'))).toBe('09.30')
    expect(formatTimeForInput('09:30', resolveTimeInputFormat('mm-HH'))).toBe('30-09')
  })

  it('canonicalizes padded and single-digit candidates and rejects invalid ones', () => {
    expect(formatTimeValue('9:05')).toBe('09:05')
    expect(formatTimeValue('23:59')).toBe('23:59')
    expect(formatTimeValue('00:00')).toBe('00:00')
    for (const value of ['24:00', '12:60', 'ab:cd', '12', '']) expect(formatTimeValue(value)).toBeNull()
  })
})

describe('normalizeMinuteStep', () => {
  it('defaults to 1 and clamps to integers 1-60', () => {
    for (const step of [undefined, 0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(normalizeMinuteStep(step)).toBe(1)
    }
    expect(normalizeMinuteStep(15)).toBe(15)
    expect(normalizeMinuteStep(61)).toBe(60)
    expect(normalizeMinuteStep(7.9)).toBe(7)
  })
})

describe('timePickerOptions', () => {
  it('lists 24 hours and sizes the minute list by the step', () => {
    const { hours } = timePickerOptions(15)
    expect(hours).toHaveLength(24)
    expect(hours[0]).toBe('00')
    expect(hours[23]).toBe('23')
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
