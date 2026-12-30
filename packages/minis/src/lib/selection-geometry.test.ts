import { describe, expect, it } from 'vitest'

import { measureIndicatorGeometry, resolveSelectionDirection, revealScrollDelta } from './selection-geometry'

const container = { left: 0, top: 0, right: 300, bottom: 40, width: 300, height: 40 }

describe('resolveSelectionDirection', () => {
  it('uses the closest explicit dir and falls back to ltr', () => {
    const root = document.createElement('div')
    root.setAttribute('dir', 'rtl')
    const child = document.createElement('span')
    root.appendChild(child)
    expect(resolveSelectionDirection(child)).toBe('rtl')
    expect(resolveSelectionDirection(null)).toBe('ltr')

    const ltr = document.createElement('div')
    ltr.setAttribute('dir', 'ltr')
    root.appendChild(ltr)
    expect(resolveSelectionDirection(ltr)).toBe('ltr')

    const nested = document.createElement('div')
    ltr.appendChild(nested)
    expect(resolveSelectionDirection(nested)).toBe('ltr')
  })
})

describe('measureIndicatorGeometry', () => {
  it('measures LTR content coordinates with scrollLeft included', () => {
    const target = { left: 60, top: 5, right: 140, bottom: 35, width: 80, height: 30 }
    expect(measureIndicatorGeometry({ container, target, scrollLeft: 0, scrollTop: 0, direction: 'ltr' })).toEqual({
      x: 60,
      y: 5,
      width: 80,
      height: 30,
    })
    // Scrolled right by 20: the target rect shifts left by 20 and scrollLeft restores content x.
    expect(
      measureIndicatorGeometry({
        container,
        target: { ...target, left: 40, right: 120 },
        scrollLeft: 20,
        scrollTop: 3,
        direction: 'ltr',
      }),
    ).toEqual({ x: 60, y: 8, width: 80, height: 30 })
  })

  it('mirrors the start-anchored transform offset for RTL and keeps it stable across scroll', () => {
    const target = { left: 100, top: 5, right: 180, bottom: 35, width: 80, height: 30 }
    // RTL start is the right edge: offset from the right edge is 120, transform moves left.
    expect(measureIndicatorGeometry({ container, target, scrollLeft: 0, scrollTop: 0, direction: 'rtl' })).toEqual({
      x: -120,
      y: 5,
      width: 80,
      height: 30,
    })
    // Scrolled toward the start (negative scrollLeft in modern RTL): rect shifts right by 30.
    expect(
      measureIndicatorGeometry({
        container,
        target: { ...target, left: 130, right: 210 },
        scrollLeft: -30,
        scrollTop: 0,
        direction: 'rtl',
      }),
    ).toEqual({ x: -120, y: 5, width: 80, height: 30 })
    const atStart = { ...container, left: 40, right: 340 }
    expect(
      measureIndicatorGeometry({ container: atStart, target, scrollLeft: 0, scrollTop: 0, direction: 'ltr' }),
    ).toEqual({ x: 60, y: 5, width: 80, height: 30 })
  })
})

describe('revealScrollDelta', () => {
  it('returns the physical scroll adjustment for clipped items in both directions', () => {
    expect(revealScrollDelta(container, { ...container, left: -20, right: 60, width: 80 }, 'ltr')).toBe(-20)
    expect(revealScrollDelta(container, { ...container, left: 260, right: 340, width: 80 }, 'ltr')).toBe(40)
    expect(revealScrollDelta(container, { ...container, left: 20, right: 80, width: 60 }, 'ltr')).toBe(0)
    expect(revealScrollDelta(container, { ...container, left: -20, right: 60, width: 80 }, 'rtl')).toBe(-20)
    expect(revealScrollDelta(container, { ...container, left: 260, right: 340, width: 80 }, 'rtl')).toBe(40)
    expect(revealScrollDelta(container, { ...container, left: 20, right: 80, width: 60 }, 'rtl')).toBe(0)
  })
})
