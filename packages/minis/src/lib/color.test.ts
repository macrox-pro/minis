import { describe, expect, it } from 'vitest'

import { DEFAULT_HEX_COLOR, formatHexColor, normalizeExternalHex, parseHexColor } from './color'

describe('color helpers', () => {
  it('parses and formats opaque sRGB hex values with optional #', () => {
    expect(parseHexColor('#ff0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(parseHexColor('00ff00')).toEqual({ r: 0, g: 255, b: 0 })
    expect(parseHexColor('#0000FF')).toEqual({ r: 0, g: 0, b: 255 })
    expect(parseHexColor('#000000')).toEqual({ r: 0, g: 0, b: 0 })
    expect(parseHexColor('#A1b2C3')).toEqual({ r: 161, g: 178, b: 195 })
  })

  it('formats canonical uppercase hex, rounds and clamps channels', () => {
    expect(formatHexColor({ r: 255, g: 0, b: 0 })).toBe('#FF0000')
    expect(formatHexColor({ r: 0, g: 0, b: 0 })).toBe('#000000')
    expect(formatHexColor({ r: 161, g: 178, b: 195 })).toBe('#A1B2C3')
    expect(formatHexColor({ r: 300, g: -10, b: 15.6 })).toBe('#FF0010')
    expect(formatHexColor({ r: Number.NaN, g: Number.POSITIVE_INFINITY, b: 1 })).toBe('#000001')
    expect(DEFAULT_HEX_COLOR).toBe('#000000')
  })

  it('round-trips primary and black colors', () => {
    for (const hex of ['#FF0000', '#000000', '#A1B2C3']) {
      const parsed = parseHexColor(hex)
      expect(parsed).not.toBeNull()
      expect(formatHexColor(parsed!)).toBe(hex)
    }
  })

  it('rejects malformed drafts and external values, accepting only external #RRGGBB', () => {
    for (const invalid of ['', '#', '#fff', '#ff00zz', 'ff00001', ' #ff0000', '#ff0000 ', 'rgb(255, 0, 0)']) {
      expect(parseHexColor(invalid)).toBeNull()
    }
    expect(parseHexColor('#FF0000')).not.toBeNull()
    expect(normalizeExternalHex('#ff0000')).toBe('#FF0000')
    expect(normalizeExternalHex('#a1B2c3')).toBe('#A1B2C3')
    expect(normalizeExternalHex('ff0000')).toBeNull()
    expect(normalizeExternalHex('#fff')).toBeNull()
    expect(normalizeExternalHex(' #ff0000')).toBeNull()
    expect(normalizeExternalHex('#ff0000 ')).toBeNull()
    expect(normalizeExternalHex(undefined)).toBeNull()
  })
})
