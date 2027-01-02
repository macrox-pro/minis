import { describe, expect, it } from 'vitest'

import { DEFAULT_TIMING, motionStyle, normalizeTimingMs } from './timing'

describe('shared timing defaults', () => {
  it('keeps intentional JavaScript defaults in one typed record', () => {
    expect(DEFAULT_TIMING.snackbar.duration).toBe(4000)
    expect(DEFAULT_TIMING.typeahead).toEqual({ options: 500, treeView: 500, dropdown: 750 })
    expect(DEFAULT_TIMING.timePicker.scrollEndDelay).toBe(150)
    expect(DEFAULT_TIMING.selection.duration).toBe(220)
    expect(DEFAULT_TIMING.calendarStrip.duration).toBe(360)
  })

  it('normalizes invalid delays to the shared default and keeps zero instant', () => {
    expect(normalizeTimingMs(undefined, 150)).toBe(150)
    expect(normalizeTimingMs(-1, 150)).toBe(150)
    expect(normalizeTimingMs(Number.POSITIVE_INFINITY, 150)).toBe(150)
    expect(normalizeTimingMs(0, 150)).toBe(0)
    expect(normalizeTimingMs(45, 150)).toBe(45)
  })

  it('lets valid per-instance motion values override CSS while omitting invalid fields', () => {
    expect(
      motionStyle(
        { enter: 0, exit: -1, restack: 80 },
        {
          enter: '--minis-float-in-duration',
          exit: '--minis-float-out-duration',
          restack: '--minis-snackbar-restack-duration',
        },
      ),
    ).toEqual({ '--minis-float-in-duration': '0ms', '--minis-snackbar-restack-duration': '80ms' })
  })
})
