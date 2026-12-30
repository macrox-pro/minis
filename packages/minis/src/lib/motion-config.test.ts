import { describe, expect, it } from 'vitest'

import { resolveMotionConfig } from './motion-config'

const selection = { duration: 220, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }

describe('resolveMotionConfig', () => {
  it('defaults to the selection contract, disables for false and resolves object overrides', () => {
    expect(resolveMotionConfig()).toEqual(selection)
    expect(resolveMotionConfig(true)).toEqual(selection)
    expect(resolveMotionConfig(false)).toBeNull()
    expect(resolveMotionConfig({ duration: 120, easing: 'linear' })).toEqual({ duration: 120, easing: 'linear' })
    expect(resolveMotionConfig({ duration: 0 })).toBeNull()
    expect(resolveMotionConfig({ easing: 'cubic-bezier(0.2, 0, 0.4, 1)' })).toEqual({
      duration: 220,
      easing: 'cubic-bezier(0.2, 0, 0.4, 1)',
    })
    expect(resolveMotionConfig({ duration: 80 })).toEqual({ duration: 80, easing: selection.easing })
    expect(resolveMotionConfig({ easing: '  ease-out  ' })).toEqual({ duration: 220, easing: 'ease-out' })
  })

  it('falls back for invalid durations and easing strings', () => {
    for (const duration of [-10, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(resolveMotionConfig({ duration })).toEqual(selection)
    }
    for (const easing of ['', 'nope', 'cubic-bezier(1.5, 0, 0, 0)', 'cubic-bezier(0, 0, 1)', 42]) {
      expect(resolveMotionConfig({ easing: easing as string })).toEqual(selection)
    }
  })

  it('accepts custom defaults for the strip contract without changing its 360ms/ease-in-out values', () => {
    const strip = { duration: 360, easing: 'ease-in-out' }
    expect(resolveMotionConfig(undefined, strip)).toEqual(strip)
    expect(resolveMotionConfig({ duration: 100, easing: 'nope' }, strip)).toEqual({
      duration: 100,
      easing: 'ease-in-out',
    })
  })
})
