import { act, renderHook } from '@testing-library/react'
import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { dayKey } from '../lib/calendar-date'
import { useToday } from './use-today'

const msPerHour = 3_600_000
const msPerDay = 24 * msPerHour

function TodayProbe({ today }: { today?: Date }) {
  const value = useToday(today)
  return <div data-today={value == null ? 'none' : dayKey(value)}>{value == null ? '' : value.getDate()}</div>
}

/**
 * A local day in the host timezone whose midnight-to-midnight span differs
 * from 24h (a DST transition), found by pure Date math; `null` on fixed-offset
 * timezones where no such day exists.
 */
function findDstDay(): { start: Date; spanMs: number } | null {
  for (let month = 0; month < 12; month += 1) {
    for (let day = 1; day <= 27; day += 1) {
      const start = new Date(2026, month, day)
      const span = new Date(2026, month, day + 1).getTime() - start.getTime()
      if (span !== msPerDay) return { start, spanMs: span }
    }
  }
  return null
}

describe('useToday', () => {
  describe('live day', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('resolves the current local midnight after mount', () => {
      vi.setSystemTime(new Date(2026, 5, 15, 14, 30, 0))
      const { result } = renderHook(() => useToday())
      expect(result.current).toEqual(new Date(2026, 5, 15))
    })

    it('rolls over to the next day when the local midnight timer fires', () => {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 30, 0))
      const { result } = renderHook(() => useToday())
      expect(result.current).toEqual(new Date(2026, 5, 15))
      act(() => {
        vi.advanceTimersByTime(30 * 60_000 + 1)
      })
      expect(result.current).toEqual(new Date(2026, 5, 16))
    })

    it('schedules the DST-correct midnight delay (23h and 25h days)', () => {
      const dst = findDstDay()
      if (dst == null) return
      const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
      // One hour before the short/long local midnight: the delay must be the
      // DST span minus that hour, not the fixed 24h minus that hour.
      vi.setSystemTime(new Date(dst.start.getTime() + 23 * msPerHour))
      renderHook(() => useToday())
      const expectedDelay = dst.spanMs - msPerHour
      const delays = setTimeoutSpy.mock.calls.map((call) => call[1])
      expect(delays).toContain(expectedDelay)
      expect(delays).not.toContain(msPerDay - msPerHour)
      setTimeoutSpy.mockRestore()
    })

    it('recovers the new day from a missed timer on window focus', () => {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 59, 0))
      const { result } = renderHook(() => useToday())
      // The clock crosses midnight without any timer firing (background tab).
      vi.setSystemTime(new Date(2026, 5, 16, 9, 0, 0))
      act(() => {
        window.dispatchEvent(new Event('focus'))
      })
      expect(result.current).toEqual(new Date(2026, 5, 16))
    })

    it('recovers the new day from a missed timer on becoming visible', () => {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 59, 0))
      const { result } = renderHook(() => useToday())
      vi.setSystemTime(new Date(2026, 5, 16, 9, 0, 0))
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'))
      })
      expect(result.current).toEqual(new Date(2026, 5, 16))
    })

    it('keeps one shared timer and listener set for multiple subscribers', () => {
      const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
      const addSpy = vi.spyOn(document, 'addEventListener')
      const first = renderHook(() => useToday())
      const second = renderHook(() => useToday())
      const subscriptions = setTimeoutSpy.mock.calls.length
      const listenerAdds = addSpy.mock.calls.filter(([type]) => type === 'visibilitychange').length
      expect(subscriptions).toBe(1)
      expect(listenerAdds).toBe(1)
      first.unmount()
      second.unmount()
      expect(vi.getTimerCount()).toBe(0)
      setTimeoutSpy.mockRestore()
      addSpy.mockRestore()
    })

    it('clears the timer and listeners on unmount', () => {
      const removeSpy = vi.spyOn(document, 'removeEventListener')
      const { unmount } = renderHook(() => useToday())
      expect(vi.getTimerCount()).toBe(1)
      unmount()
      expect(vi.getTimerCount()).toBe(0)
      expect(removeSpy.mock.calls.some(([type]) => type === 'visibilitychange')).toBe(true)
      removeSpy.mockRestore()
    })
  })

  describe('fixed today prop', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('returns the normalized fixed day without timers or listeners, stable across midnight and refocus', () => {
      const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
      const addSpy = vi.spyOn(document, 'addEventListener')
      vi.setSystemTime(new Date(2026, 5, 15, 23, 30, 0))
      const { result } = renderHook(() => useToday(new Date(2026, 5, 10, 15, 45)))
      expect(result.current).toEqual(new Date(2026, 5, 10))
      expect(setTimeoutSpy).not.toHaveBeenCalled()
      expect(addSpy.mock.calls.some(([type]) => type === 'visibilitychange')).toBe(false)
      act(() => {
        vi.advanceTimersByTime(msPerDay)
      })
      window.dispatchEvent(new Event('focus'))
      expect(result.current).toEqual(new Date(2026, 5, 10))
      setTimeoutSpy.mockRestore()
      addSpy.mockRestore()
    })

    it('resubscribes live only when the prop returns to undefined', () => {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 30, 0))
      const { result, rerender } = renderHook(({ today }: { today?: Date }) => useToday(today), {
        initialProps: { today: new Date(2026, 5, 10) } as { today?: Date },
      })
      expect(vi.getTimerCount()).toBe(0)
      rerender({ today: undefined })
      expect(vi.getTimerCount()).toBe(1)
      act(() => {
        vi.advanceTimersByTime(msPerDay)
      })
      expect(result.current).toEqual(new Date(2026, 5, 16))
    })
  })

  describe('server snapshot', () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    it('renders no today marker on the server snapshot', () => {
      const html = renderToString(<TodayProbe />)
      expect(html).toContain('data-today="none"')
    })

    it('hydrates without a mismatch and resolves the client day after', async () => {
      const errorSpy = vi.spyOn(console, 'error')
      const html = renderToString(<TodayProbe />)
      const container = document.createElement('div')
      container.innerHTML = html
      document.body.appendChild(container)
      let resolvedKey: string | null = 'unset'
      const probe = (
        <StrictMode>
          <TodayProbe />
        </StrictMode>
      )
      // Hydration render uses the server snapshot (null); the post-hydration
      // client snapshot then resolves the real day.
      await act(async () => {
        hydrateRoot(container, probe)
        await Promise.resolve()
      })
      const clientKey = dayKey(new Date())
      resolvedKey = container.firstElementChild?.getAttribute('data-today') ?? null
      expect(resolvedKey).toBe(clientKey)
      const mismatches = errorSpy.mock.calls.filter((call) => String(call[0]).includes('Hydration'))
      expect(mismatches).toEqual([])
      errorSpy.mockRestore()
      container.remove()
    })
  })
})
