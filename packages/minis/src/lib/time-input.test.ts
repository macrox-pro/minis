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
  it('returns the default HH:mm format when the mask is omitted or malformed', () => {
    expect(resolveTimeInputFormat(undefined)).toEqual(defaultTimeFormat)
    expect(resolveTimeInputFormat(undefined).order).toEqual(['hours', 'minutes'])
    expect(resolveTimeInputFormat(undefined).pattern).toBe('HH:mm')
    for (const mask of ['hh:mm', 'HH:MM', 'HHxmm', 'HH2mm', 'HH', 'mm:mm:mm', '-HH:mm', 'HH:mm-', '']) {
      expect(resolveTimeInputFormat(mask)).toEqual(defaultTimeFormat)
    }
  })

  it('builds the format from an explicit mask in any token order', () => {
    expect(resolveTimeInputFormat('HH.mm')).toEqual({
      order: ['hours', 'minutes'],
      literals: ['.'],
      pattern: 'HH.mm',
    })
    expect(resolveTimeInputFormat('mm-HH')).toEqual({
      order: ['minutes', 'hours'],
      literals: ['-'],
      pattern: 'mm-HH',
    })
    expect(resolveTimeInputFormat('HH mm').literals).toEqual([' '])
    expect(resolveTimeInputFormat('HHmm').literals).toEqual([''])
  })
})

describe('maskTimeDigits', () => {
  it('inserts the colon after the hour and caps four digits', () => {
    expect(maskTimeDigits('')).toBe('')
    expect(maskTimeDigits('9')).toBe('9')
    expect(maskTimeDigits('09')).toBe('09')
    expect(maskTimeDigits('093')).toBe('09:3')
    expect(maskTimeDigits('0930')).toBe('09:30')
    expect(maskTimeDigits('09305')).toBe('09:30')
  })

  it('weaves custom masks by their segment order', () => {
    const dot = resolveTimeInputFormat('HH.mm')
    expect(maskTimeDigits('0930', dot)).toBe('09.30')
    const reversed = resolveTimeInputFormat('mm-HH')
    expect(maskTimeDigits('3009', reversed)).toBe('30-09')
    expect(maskTimeDigits('3009', resolveTimeInputFormat('HHmm'))).toBe('3009')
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

  it('rejects incomplete and out-of-range times', () => {
    for (const text of ['9:30', '09:3', '0930', '', '24:00', '99:99', '12:60']) {
      expect(parseMaskedTime(text)).toBeNull()
    }
  })

  it('parses custom masks and enforces the same bounds per segment', () => {
    expect(parseMaskedTime('09.30', resolveTimeInputFormat('HH.mm'))).toBe('09:30')
    expect(parseMaskedTime('30-09', resolveTimeInputFormat('mm-HH'))).toBe('09:30')
    expect(parseMaskedTime('0930', resolveTimeInputFormat('HHmm'))).toBe('09:30')
    expect(parseMaskedTime('24.00', resolveTimeInputFormat('HH.mm'))).toBeNull()
    expect(parseMaskedTime('60-09', resolveTimeInputFormat('mm-HH'))).toBeNull()
    expect(parseMaskedTime('09.60', resolveTimeInputFormat('HH.mm'))).toBeNull()
    expect(parseMaskedTime('09:30', resolveTimeInputFormat('HH.mm'))).toBeNull()
  })
})

describe('formatTimeForInput', () => {
  it('prints the canonical value in the format order', () => {
    expect(formatTimeForInput('09:30', defaultTimeFormat)).toBe('09:30')
    expect(formatTimeForInput('09:30', resolveTimeInputFormat('HH.mm'))).toBe('09.30')
    expect(formatTimeForInput('09:30', resolveTimeInputFormat('mm-HH'))).toBe('30-09')
  })
})

describe('formatTimeValue', () => {
  it('canonicalizes padded and single-digit candidates and rejects invalid ones', () => {
    expect(formatTimeValue('9:05')).toBe('09:05')
    expect(formatTimeValue('23:59')).toBe('23:59')
    expect(formatTimeValue('00:00')).toBe('00:00')
    for (const value of ['24:00', '12:60', 'ab:cd', '12', '']) expect(formatTimeValue(value)).toBeNull()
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
