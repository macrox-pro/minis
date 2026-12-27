import { describe, expect, it } from 'vitest'

import { pickContrast } from './contrast'

describe('pickContrast', () => {
  it.each([
    ['rgba(255, 255, 255, 1)', 'rgb(90% 90% 90% / 100%)', 'dark'],
    ['hsl(240deg 100% 20%)', 'hsla(0, 0%, 0%, 1)', 'light'],
    ['oklab(90% none none)', 'oklch(90% 0 none)', 'dark'],
    ['#000', '#fff', 'dark'],
    ['color(srgb-linear 0.2 0.2 0.2)', '#aaa', 'dark'],
  ])('picks the foreground with the better minimum contrast for %s and %s', (from, to, expected) => {
    expect(pickContrast(from, to)).toBe(expected)
    expect(pickContrast(to, from)).toBe(expected)
  })

  it('prefers light when the two contrast token defaults tie', () => {
    expect(pickContrast('#09090b', '#fff')).toBe('light')
  })

  it.each([undefined, '', 'var(--brand)', '#fff8', 'hsl(30 10% 90% / 99%)', 'color(srgb 1 1 1 / none)'])(
    'leaves the decision open for an unresolved or translucent stop %s',
    (stop) => {
      expect(pickContrast(stop, '#fff')).toBeUndefined()
      expect(pickContrast('#fff', stop)).toBeUndefined()
    },
  )
})
