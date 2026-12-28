import { describe, expect, it } from 'vitest'

import { joinWithLiterals, parseTokenMask } from './token-mask'

const dateTokens = ['DD', 'MM', 'YYYY']
const timeTokens = ['HH', 'mm']

describe('parseTokenMask', () => {
  it('parses canonical date and time masks', () => {
    expect(parseTokenMask('DD/MM/YYYY', dateTokens)).toEqual({
      order: ['DD', 'MM', 'YYYY'],
      literals: ['/', '/'],
      pattern: 'DD/MM/YYYY',
    })
    expect(parseTokenMask('HH:mm', timeTokens)).toEqual({
      order: ['HH', 'mm'],
      literals: [':'],
      pattern: 'HH:mm',
    })
  })

  it('orders tokens freely and allows varied or empty separators', () => {
    expect(parseTokenMask('YYYY-MM-DD', dateTokens)?.order).toEqual(['YYYY', 'MM', 'DD'])
    expect(parseTokenMask('mm-HH', timeTokens)?.order).toEqual(['mm', 'HH'])
    expect(parseTokenMask('DD.MM-YYYY', dateTokens)?.literals).toEqual(['.', '-'])
    expect(parseTokenMask('DD.MM YYYY', dateTokens)?.literals).toEqual(['.', ' '])
    expect(parseTokenMask('DD--MM--YYYY', dateTokens)?.literals).toEqual(['--', '--'])
    expect(parseTokenMask('DDMMYYYY', dateTokens)).toEqual({
      order: ['DD', 'MM', 'YYYY'],
      literals: ['', ''],
      pattern: 'DDMMYYYY',
    })
    expect(parseTokenMask('HHmm', timeTokens)?.literals).toEqual([''])
  })

  it('matches tokens greedy longest-first regardless of token order', () => {
    expect(parseTokenMask('DD/MM/YYYY', ['YYYY', 'DD', 'MM'])?.order).toEqual(['DD', 'MM', 'YYYY'])
    expect(parseTokenMask('YYYYMMDD', ['MM', 'DD', 'YYYY'])?.order).toEqual(['YYYY', 'MM', 'DD'])
  })

  it('rejects malformed token layouts', () => {
    const invalid: Array<[string, readonly string[]]> = [
      ['', dateTokens],
      ['DD/MM', dateTokens],
      ['HH', timeTokens],
      ['DD-MM-DD', dateTokens],
      ['HH:mm:mm', timeTokens],
      ['-DD.MM.YYYY', dateTokens],
      ['DD.MM.YYYY-', dateTokens],
      [' DD.MM.YYYY', dateTokens],
      [':HH:mm', timeTokens],
      ['YYMMDD', dateTokens],
    ]
    for (const [mask, tokens] of invalid) expect(parseTokenMask(mask, tokens)).toBeNull()
  })

  it('rejects ASCII letters and digits inside literals (and wrong-case tokens)', () => {
    const invalid: Array<[string, readonly string[]]> = [
      ['DDxMMxYYYY', dateTokens],
      ['DD.MM.YEARS', dateTokens],
      ['DD1MMYYYY', dateTokens],
      ['HH2mm', timeTokens],
      ['HHqmm', timeTokens],
      ['dd.MM.yyyy', dateTokens],
      ['hh:mm', timeTokens],
      ['DDYYMM', dateTokens],
    ]
    for (const [mask, tokens] of invalid) expect(parseTokenMask(mask, tokens)).toBeNull()
  })
})

describe('joinWithLiterals', () => {
  it('joins parts with per-gap, empty or no literals', () => {
    expect(joinWithLiterals(['20', '12', '2026'], ['.', '-'])).toBe('20.12-2026')
    expect(joinWithLiterals(['14', '30'], [':'])).toBe('14:30')
    expect(joinWithLiterals(['20', '12', '2026'], ['', ''])).toBe('20122026')
    expect(joinWithLiterals(['2026'], [])).toBe('2026')
  })
})
