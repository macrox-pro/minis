import { act, fireEvent, render } from '@testing-library/react'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installFrameQueue } from '../../testing/frame-queue'
import { CalendarStrip } from './calendar-strip'
import { Stack } from './stack'
import { Text } from './text'

function formatSelected(date: Date, locale?: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function CalendarStripDemo({
  days,
  locale,
  pins,
  scroll,
  today,
}: {
  days?: number
  locale?: string
  pins?: Date[]
  scroll?: boolean
  today?: Date
}) {
  const [selected, setSelected] = useState(() => new Date(2026, 11, 20))
  return (
    <Stack gap="sm">
      <CalendarStrip
        date={selected}
        onChange={setSelected}
        days={days}
        locale={locale}
        pins={pins}
        scroll={scroll}
        today={today}
      />
      <Text>{formatSelected(selected, locale)}</Text>
    </Stack>
  )
}

const date = new Date(2026, 11, 20)

function mockStripMetrics(scroller: HTMLDivElement, clientWidth = 280) {
  Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: clientWidth })
  const cells = [...scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')]
  cells.forEach((cell, index) => {
    Object.defineProperty(cell, 'offsetLeft', { configurable: true, value: index * 48 })
    Object.defineProperty(cell, 'offsetWidth', { configurable: true, value: 40 })
  })
  Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: cells.length * 48 })
}

describe('CalendarStrip', () => {
  describe('strip behavior', () => {
    it('commits the pressed day through onChange', () => {
      const onChange = vi.fn()
      const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
      const selected = container.querySelector('[aria-pressed="true"]') as HTMLElement
      const next = selected.parentElement?.nextElementSibling?.querySelector(
        '[data-slot="calendar-strip-day"]',
      ) as HTMLElement
      fireEvent.click(next)
      expect(onChange).toHaveBeenCalledTimes(1)
      const value = onChange.mock.calls[0]?.[0] as Date
      expect(value.getDate()).toBe(21)
    })

    it('does not change the selected date when swiped and accepts a keyboard click after pointer hover', () => {
      const onSwipe = vi.fn()
      const swipe = render(<CalendarStrip date={date} onChange={onSwipe} locale="en-US" />)
      const swipeElement = swipe.container.firstElementChild as HTMLDivElement
      fireEvent.pointerDown(swipeElement, { clientX: 80 })
      fireEvent.pointerMove(swipeElement, { clientX: 20, buttons: 1 })
      fireEvent.click(swipeElement.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement, { detail: 1 })
      expect(onSwipe).not.toHaveBeenCalled()

      const onHover = vi.fn()
      const hover = render(<CalendarStrip date={date} onChange={onHover} locale="en-US" />)
      const hoverElement = hover.container.firstElementChild as HTMLDivElement
      fireEvent.pointerMove(hoverElement, { clientX: 20 })
      fireEvent.click(hoverElement.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement)
      expect(onHover).toHaveBeenCalledTimes(1)
    })

    it('keeps the browse position across a re-render with the same selected day', () => {
      const onChange = vi.fn()
      const { container, rerender } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
      const scroller = container.firstElementChild as HTMLDivElement
      mockStripMetrics(scroller)
      scroller.scrollLeft = 1000

      rerender(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)

      expect(scroller.scrollLeft).toBe(1000)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('forwards the caller pointer handlers', () => {
      const onPointerDown = vi.fn()
      const onPointerMove = vi.fn()
      const { container } = render(
        <CalendarStrip
          date={date}
          onChange={() => undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
        />,
      )
      const el = container.firstElementChild as HTMLDivElement

      fireEvent.pointerDown(el, { clientX: 10 })
      fireEvent.pointerMove(el, { clientX: 30 })

      expect(onPointerDown).toHaveBeenCalledTimes(1)
      expect(onPointerMove).toHaveBeenCalledTimes(1)
    })

    it('moves the selected date with arrow keys and respects caller cancellation', () => {
      const onChange = vi.fn()
      const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
      fireEvent.keyDown(container.firstElementChild as HTMLElement, { key: 'ArrowRight' })
      const next = onChange.mock.calls[0]?.[0] as Date
      expect(next.getDate()).toBe(21)

      const cancelledChange = vi.fn()
      const cancelled = render(
        <CalendarStrip date={date} onChange={cancelledChange} onKeyDown={(event) => event.preventDefault()} />,
      )
      fireEvent.keyDown(cancelled.container.querySelector('[aria-pressed="true"]') as HTMLElement, {
        key: 'ArrowRight',
      })
      expect(cancelledChange).not.toHaveBeenCalled()
    })

    it('marks caller pins as a dot and today as a ring, including a shared day', () => {
      const today = new Date(2026, 11, 22)
      const { container } = render(
        <CalendarStrip date={date} onChange={() => undefined} locale="en-US" pins={[date, today]} today={today} />,
      )
      const pinned = container.querySelectorAll('[data-slot="calendar-strip-day"][data-pinned="true"]')
      expect(pinned).toHaveLength(2)
      expect(container.querySelector('[aria-pressed="true"]')).toHaveAttribute('data-pinned', 'true')
      expect(container.querySelectorAll('[data-slot="calendar-strip-pin"] [data-slot="badge"]')).toHaveLength(2)
      const todayButton = container.querySelector('[data-today="true"]') as HTMLElement
      expect(todayButton).toHaveAttribute('data-pinned', 'true')
      expect(todayButton.parentElement?.querySelector('[data-slot="badge"]')).not.toBeNull()
      expect(container.querySelector('[aria-pressed="true"]')).not.toHaveAttribute('data-today')
    })

    it('marks the current date when today is omitted and moves the ring when today changes', () => {
      const current = new Date()
      const view = render(<CalendarStrip date={current} onChange={() => undefined} locale="en-US" />)
      expect(view.container.querySelector('[data-today="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent(
        String(current.getDate()),
      )
      view.rerender(<CalendarStrip date={current} onChange={() => undefined} locale="en-US" today={date} />)
      expect(view.container.querySelector('[data-today="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent(
        '20',
      )
    })

    it('defaults scroll to true and shows exactly days dates when scroll is false', () => {
      const scrolling = render(<CalendarStrip date={date} onChange={() => undefined} locale="en-US" days={5} />)
      expect(scrolling.container.querySelectorAll('[data-slot="calendar-strip-day"]').length).toBeGreaterThan(5)
      scrolling.unmount()

      const fixed = render(
        <CalendarStrip date={date} onChange={() => undefined} locale="en-US" days={5} scroll={false} />,
      )
      const days = fixed.container.querySelectorAll('[data-slot="calendar-strip-day"]')
      expect(days).toHaveLength(5)
      expect(
        fixed.container.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]'),
      ).toHaveTextContent('20')
      const labels = [...days].map((day) => day.querySelector('[data-slot="calendar-strip-date"]')?.textContent)
      expect(labels).toEqual(['18', '19', '20', '21', '22'])
    })

    it('does not snap browse position back after scrolling to the window edge', () => {
      const { container } = render(<CalendarStrip date={date} onChange={() => undefined} locale="en-US" />)
      const scroller = container.firstElementChild as HTMLDivElement
      mockStripMetrics(scroller)
      const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth)
      scroller.scrollLeft = maxScroll
      fireEvent.scroll(scroller)
      mockStripMetrics(scroller)
      expect(scroller.scrollLeft).toBeGreaterThan(0)
      const selected = scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')
      expect(selected).toHaveTextContent('20')
    })

    it('reuses date formatters until the locale changes', () => {
      const format = vi.spyOn(Intl, 'DateTimeFormat')
      try {
        const { rerender } = render(<CalendarStrip date={date} locale="en-US" onChange={vi.fn()} />)
        const initial = format.mock.calls.length
        rerender(<CalendarStrip date={new Date(date)} locale="en-US" onChange={vi.fn()} />)
        expect(format).toHaveBeenCalledTimes(initial)
        rerender(<CalendarStrip date={date} locale="fr-FR" onChange={vi.fn()} />)
        expect(format.mock.calls.length).toBeGreaterThan(initial)
      } finally {
        format.mockRestore()
      }
    })

    it('keeps two-digit years in the same century when navigating across a month', () => {
      const ancient = new Date(2000, 0, 31)
      ancient.setFullYear(42)
      const onChange = vi.fn()
      const { getByRole } = render(<CalendarStrip date={ancient} onChange={onChange} scroll={false} />)
      fireEvent.keyDown(getByRole('button', { pressed: true }), { key: 'ArrowRight' })
      const next = new Date(ancient)
      next.setDate(32)
      expect(onChange).toHaveBeenCalledExactlyOnceWith(next)
    })

    it('skips the full cell measurement pass while browsing the middle of the window', () => {
      const { container } = render(<CalendarStrip date={date} onChange={vi.fn()} />)
      const scroller = container.firstElementChild as HTMLDivElement
      mockStripMetrics(scroller)
      const reads = vi.fn()
      for (const [index, cell] of Array.from(scroller.children).entries()) {
        Object.defineProperty(cell, 'offsetLeft', {
          configurable: true,
          get() {
            reads()
            return index * 48
          },
        })
      }
      scroller.scrollLeft = 1000
      fireEvent.scroll(scroller)
      expect(reads).toHaveBeenCalledTimes(2)
      expect(scroller.scrollLeft).toBe(1000)
    })

    it('keeps one keyboard stop and moves focus when a controlled date changes', () => {
      const { getByRole, getAllByRole } = render(<CalendarStripDemo days={1} scroll={false} />)
      const selected = getByRole('button', { pressed: true })
      selected.focus()
      fireEvent.keyDown(selected, { key: 'ArrowRight' })
      expect(getByRole('button', { pressed: true })).toHaveFocus()
      expect(getByRole('button', { pressed: true })).not.toBe(selected)
      expect(getAllByRole('button').filter((button) => button.tabIndex === 0)).toHaveLength(1)
    })

    it('does not steal focus after a delayed keyboard request and a blur', () => {
      const { getByRole, rerender } = render(<CalendarStrip date={date} onChange={() => {}} />)
      const day = getByRole('button', { pressed: true })
      day.focus()
      fireEvent.keyDown(day, { key: 'ArrowRight' })
      day.blur()
      rerender(<CalendarStrip date={new Date(2026, 11, 21)} onChange={() => {}} />)
      expect(getByRole('button', { pressed: true })).not.toHaveFocus()
    })
  })

  // `mockStripMetrics` centers cell `index` at `index * 48 - 120` in a 280px
  // scrollport; the selected day starts at index 24, the next at 25.
  const initialScrollLeft = 24 * 48 - 120
  const nextScrollLeft = 25 * 48 - 120

  /**
   * Geometry-true strip metrics at the HTMLElement prototype level: every
   * rendered `calendar-strip-cell` reports its offset from its live sibling
   * index, the way a real flex row lays out, so a rebuilt window actually
   * shifts the cells and any teleport becomes observable. The scroller is a
   * 280px scrollport and cells are 40px wide.
   */
  function installPrototypeStripMetrics() {
    const saved = {
      offsetLeft: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetLeft'),
      offsetWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth'),
      clientWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth'),
    }
    Object.defineProperty(HTMLElement.prototype, 'offsetLeft', {
      configurable: true,
      get(this: HTMLElement) {
        if (this.dataset.slot === 'calendar-strip-cell' && this.parentElement != null) {
          const index = Array.prototype.indexOf.call(this.parentElement.children, this)
          return index * 48
        }
        return saved.offsetLeft?.get?.call(this) ?? 0
      },
    })
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get(this: HTMLElement) {
        if (this.dataset.slot === 'calendar-strip-cell') return 40
        return saved.offsetWidth?.get?.call(this) ?? 0
      },
    })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        if (this.dataset.slot === 'calendar-strip') return 280
        return saved.clientWidth?.get?.call(this) ?? 0
      },
    })
    return () => {
      for (const [name, descriptor] of Object.entries(saved)) {
        if (descriptor == null) Reflect.deleteProperty(HTMLElement.prototype, name)
        else Object.defineProperty(HTMLElement.prototype, name, descriptor)
      }
    }
  }

  describe('animation', () => {
    let queue: ReturnType<typeof installFrameQueue>
    let restoreMetrics: () => void

    beforeEach(() => {
      queue = installFrameQueue()
      restoreMetrics = installPrototypeStripMetrics()
    })

    afterEach(() => {
      queue.restore()
      restoreMetrics()
      vi.restoreAllMocks()
    })

    function renderStrip(props: Partial<Parameters<typeof CalendarStrip>[0]> = {}) {
      const view = render(<CalendarStrip date={date} onChange={vi.fn()} locale="en-US" {...props} />)
      const scroller = view.container.firstElementChild as HTMLDivElement
      // The initial mount centers instantly, before any animation frame.
      expect(scroller.scrollLeft).toBe(initialScrollLeft)
      expect(queue.frameCount).toBe(0)
      return { view, scroller }
    }

    function pressNextDay(scroller: HTMLDivElement) {
      const selected = scroller.querySelector('[aria-pressed="true"]') as HTMLElement
      return selected.parentElement?.nextElementSibling?.querySelector(
        '[data-slot="calendar-strip-day"]',
      ) as HTMLElement
    }

    /** The first rendered day's key; a window rebuild changes it. */
    function firstRenderedDay(scroller: HTMLDivElement): string | null {
      return scroller.querySelector('[data-slot="calendar-strip-cell"]')?.getAttribute('data-day') ?? null
    }

    /** Advance scheduled frames inside React's act boundary and return the next timestamp. */
    function flushFrames(count?: number, startAt = 16, stepMs = 0) {
      let timestamp = startAt
      act(() => {
        timestamp = queue.flush(count, startAt, stepMs)
      })
      return timestamp
    }

    /** Drain scheduled frames on an advancing timeline starting at `from`. */
    function flushAll(from = 0) {
      let timestamp = from
      let guard = 0
      while (queue.frameCount > 0 && guard < 20) {
        timestamp = flushFrames(1, timestamp, 50)
        guard += 1
      }
      expect(guard).toBeLessThan(20)
    }

    it('centers the pressed day through animation frames by default', () => {
      const { scroller } = renderStrip()
      const firstDay = firstRenderedDay(scroller)
      fireEvent.click(pressNextDay(scroller))
      // The target is only reached through scheduled frames.
      expect(queue.frameCount).toBeGreaterThan(0)
      expect(scroller.style.scrollSnapType).toBe('none')
      // In-window selection never rebuilds the window or shifts the cells.
      expect(firstRenderedDay(scroller)).toBe(firstDay)
      const afterFirst = flushFrames(2, 1000, 50)
      expect(scroller.scrollLeft).toBeGreaterThan(initialScrollLeft)
      expect(scroller.scrollLeft).toBeLessThan(nextScrollLeft)
      expect(scroller.style.scrollSnapType).toBe('none')
      flushAll(afterFirst)
      expect(scroller.scrollLeft).toBe(nextScrollLeft)
      expect(scroller.style.scrollSnapType).toBe('')
      expect(firstRenderedDay(scroller)).toBe(firstDay)
    })

    it('coalesces a controlled press rerender into one animation for the same target', () => {
      const view = render(<CalendarStripDemo locale="en-US" />)
      const scroller = view.container.querySelector('[data-slot="calendar-strip"]') as HTMLDivElement
      expect(scroller.scrollLeft).toBe(initialScrollLeft)
      fireEvent.click(pressNextDay(scroller))
      expect(queue.scheduled).toBe(1)
      expect(scroller.style.scrollSnapType).toBe('none')
      flushAll()
      expect(scroller.scrollLeft).toBe(nextScrollLeft)
      expect(scroller.style.scrollSnapType).toBe('')
      expect(scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('21')
    })

    it('retargets a running glide on an external date change without dropping its velocity', () => {
      const onChange = vi.fn()
      const { view, scroller } = renderStrip({ onChange })
      fireEvent.click(pressNextDay(scroller))
      flushFrames(2, 0, 50)
      const beforeRetarget = scroller.scrollLeft

      view.rerender(<CalendarStrip date={new Date(2026, 11, 19)} onChange={onChange} locale="en-US" />)

      expect(scroller.scrollLeft).toBe(beforeRetarget)
      expect(scroller.style.scrollSnapType).toBe('none')
      expect(queue.frameCount).toBe(1)
      flushFrames(1, 55, 5)
      expect(scroller.scrollLeft).toBeGreaterThan(beforeRetarget)
      flushAll(55)
      expect(scroller.scrollLeft).toBe(initialScrollLeft - 48)
      expect(scroller.style.scrollSnapType).toBe('')
    })

    it('jumps instantly when animation is false or prefers-reduced-motion', () => {
      const immediate = renderStrip({ animation: false })
      fireEvent.click(pressNextDay(immediate.scroller))
      expect(immediate.scroller.scrollLeft).toBe(nextScrollLeft)
      expect(immediate.scroller.style.scrollSnapType).toBe('')
      expect(queue.frameCount).toBe(0)
      immediate.view.unmount()

      const mediaSpy = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as unknown as MediaQueryList)
      const reduced = renderStrip()
      fireEvent.click(pressNextDay(reduced.scroller))
      expect(reduced.scroller.scrollLeft).toBe(nextScrollLeft)
      expect(reduced.scroller.style.scrollSnapType).toBe('')
      expect(queue.frameCount).toBe(0)
      mediaSpy.mockRestore()
    })

    it('configures duration and easing', () => {
      const { scroller } = renderStrip({ animation: { duration: 200, easing: 'linear' } })
      fireEvent.click(pressNextDay(scroller))
      // Half the configured duration: exactly half the distance with `linear`.
      flushFrames(2, 0, 100)
      expect(scroller.scrollLeft).toBeCloseTo((initialScrollLeft + nextScrollLeft) / 2, 4)
      flushFrames(2, 200, 100)
      expect(scroller.scrollLeft).toBe(nextScrollLeft)
    })

    it('animates the external date change of a controlled rerender within the window', () => {
      const onChange = vi.fn()
      const { view, scroller } = renderStrip({ onChange })
      const firstDay = firstRenderedDay(scroller)
      // Browsing away from the selection leaves the next external change a real
      // recentering distance; the window itself stays stable and never jumps.
      scroller.scrollLeft = 2000
      view.rerender(<CalendarStrip date={new Date(2026, 11, 21)} onChange={onChange} locale="en-US" />)
      expect(firstRenderedDay(scroller)).toBe(firstDay)
      expect(queue.frameCount).toBeGreaterThan(0)
      expect(scroller.style.scrollSnapType).toBe('none')
      flushFrames(2, 0, 50)
      expect(scroller.scrollLeft).toBeLessThan(2000)
      expect(scroller.scrollLeft).toBeGreaterThan(nextScrollLeft)
      flushAll(100)
      expect(scroller.scrollLeft).toBe(nextScrollLeft)
      expect(scroller.style.scrollSnapType).toBe('')
      expect(firstRenderedDay(scroller)).toBe(firstDay)
      expect(scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('21')
    })

    it('keeps the recycle restore instant and unfought by a running animation', () => {
      const { scroller } = renderStrip()
      fireEvent.click(pressNextDay(scroller))
      flushFrames(2, 0, 50)
      // Scroll straight to the window edge without pointer/wheel intent.
      Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 49 * 48 })
      const edge = 49 * 48 - 280
      scroller.scrollLeft = edge
      const cells = [...scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')]
      const pivot = cells
        .map((cell, index) => ({ cell, index, distance: Math.abs(cell.offsetLeft + 20 - (edge + 140)) }))
        .reduce((best, entry) => (entry.distance < best.distance ? entry : best))
      const pivotKey = pivot.cell.getAttribute('data-day')
      const viewportOffset = pivot.cell.offsetLeft - edge
      fireEvent.scroll(scroller)
      // The rebuild recenters the pivot cell; the restore pins its exact
      // pre-rebuild viewport offset directly and leftover frames do not fight it.
      const restoredCell = scroller.querySelector<HTMLElement>(`[data-day="${pivotKey}"]`)
      expect(restoredCell).not.toBeNull()
      expect(pivot.index).toBeGreaterThan(24)
      const restored = scroller.scrollLeft
      expect(restoredCell!.offsetLeft - restored).toBe(viewportOffset)
      flushAll()
      expect(scroller.scrollLeft).toBe(restored)
      expect(restoredCell!.offsetLeft - scroller.scrollLeft).toBe(viewportOffset)
    })

    it('animates the keyboard arrow selection through one glide', () => {
      const view = render(<CalendarStripDemo locale="en-US" />)
      const scroller = view.container.querySelector('[data-slot="calendar-strip"]') as HTMLDivElement
      const firstDay = firstRenderedDay(scroller)
      expect(scroller.scrollLeft).toBe(initialScrollLeft)
      fireEvent.keyDown(scroller, { key: 'ArrowRight' })
      expect(queue.frameCount).toBeGreaterThan(0)
      expect(firstRenderedDay(scroller)).toBe(firstDay)
      flushAll()
      expect(scroller.scrollLeft).toBe(nextScrollLeft)
      expect(firstRenderedDay(scroller)).toBe(firstDay)
      expect(scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('21')
    })

    it('animates an external date outside the window after rebuilding, without an instant jump', () => {
      const onChange = vi.fn()
      const { view, scroller } = renderStrip({ onChange })
      const firstDay = firstRenderedDay(scroller)
      // Dec 20 + 30 days = Jan 19 2027, outside the Dec 20 ±24 day window.
      scroller.scrollLeft = 200
      view.rerender(<CalendarStrip date={new Date(2027, 0, 19)} onChange={onChange} locale="en-US" />)
      // The rebuilt window renders new cells around Jan 19 but keeps the current
      // offset until frames advance, so the glide has no instant jump.
      expect(firstRenderedDay(scroller)).not.toBe(firstDay)
      expect(scroller.scrollLeft).toBe(200)
      expect(queue.frameCount).toBeGreaterThan(0)
      // The rebuilt window centers Jan 19 at index 24: 24 * 48 - 120.
      flushFrames(2, 0, 50)
      expect(scroller.scrollLeft).toBeGreaterThan(200)
      expect(scroller.scrollLeft).toBeLessThan(initialScrollLeft)
      flushAll(100)
      expect(scroller.scrollLeft).toBe(initialScrollLeft)
      expect(scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('19')
    })

    it('cancels a running animation on user pointer down, wheel, touch start and unmount', () => {
      const first = renderStrip()
      fireEvent.click(pressNextDay(first.scroller))
      flushFrames(2, 0, 50)
      const midFlight = first.scroller.scrollLeft
      expect(midFlight).toBeGreaterThan(initialScrollLeft)
      fireEvent.pointerDown(first.scroller, { clientX: 20 })
      expect(first.scroller.style.scrollSnapType).toBe('')
      flushFrames(10, 100, 50)
      expect(first.scroller.scrollLeft).toBe(midFlight)

      fireEvent.click(pressNextDay(first.scroller))
      flushFrames(2, 0, 50)
      expect(queue.frameCount).toBeGreaterThan(0)
      expect(first.scroller.style.scrollSnapType).toBe('none')
      fireEvent.wheel(first.scroller, { deltaY: 40 })
      expect(first.scroller.style.scrollSnapType).toBe('')
      const beforeWheel = first.scroller.scrollLeft
      flushFrames(10, 100, 50)
      expect(first.scroller.scrollLeft).toBe(beforeWheel)
      first.view.unmount()

      const touchView = render(<CalendarStrip date={date} onChange={vi.fn()} locale="en-US" />)
      const scroller = touchView.container.firstElementChild as HTMLDivElement
      fireEvent.click(pressNextDay(scroller))
      flushFrames(2, 0, 50)
      const beforeTouch = scroller.scrollLeft
      expect(scroller.style.scrollSnapType).toBe('none')
      fireEvent.touchStart(scroller)
      expect(scroller.style.scrollSnapType).toBe('')
      flushAll()
      expect(scroller.scrollLeft).toBe(beforeTouch)

      touchView.rerender(<CalendarStrip date={date} onChange={vi.fn()} locale="en-US" />)
      fireEvent.click(scroller.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement)
      expect(queue.frameCount).toBeGreaterThan(0)
      expect(scroller.style.scrollSnapType).toBe('none')
      touchView.unmount()
      expect(queue.frameCount).toBe(0)
      expect(scroller.style.scrollSnapType).toBe('')
    })

    it('finishes instantly when reduced motion turns on mid-flight', () => {
      const listeners: Array<() => void> = []
      const query = {
        matches: false,
        media: '(prefers-reduced-motion: reduce)',
        addEventListener: (_type: string, listener: () => void) => {
          listeners.push(listener)
        },
        removeEventListener: () => undefined,
      } as unknown as MediaQueryList
      const mediaSpy = vi.spyOn(window, 'matchMedia').mockReturnValue(query)
      const { scroller } = renderStrip()
      fireEvent.click(pressNextDay(scroller))
      flushFrames(2, 0, 50)
      expect(scroller.scrollLeft).toBeLessThan(nextScrollLeft)
      expect(scroller.style.scrollSnapType).toBe('none')
      Object.defineProperty(query, 'matches', { configurable: true, value: true })
      act(() => listeners[0]?.())
      expect(scroller.scrollLeft).toBe(nextScrollLeft)
      expect(scroller.style.scrollSnapType).toBe('')
      expect(queue.frameCount).toBe(0)
      mediaSpy.mockRestore()
    })

    it('recenters the fixed scroll=false window on click, Arrow and external dates without scrolling or animating', () => {
      const renderedDays = (scroller: HTMLElement) =>
        Array.from(scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')).map(
          (cell) => cell.dataset.day,
        )
      const centerKey = (scroller: HTMLElement) =>
        scroller.querySelectorAll('[data-slot="calendar-strip-cell"]')[3]?.getAttribute('data-day')
      const onChange = vi.fn()
      const view = render(<CalendarStrip date={date} onChange={onChange} days={7} scroll={false} locale="en-US" />)
      const scroller = view.container.querySelector('[data-slot="calendar-strip"]') as HTMLDivElement
      expect(renderedDays(scroller)).toEqual([
        '2026-11-17',
        '2026-11-18',
        '2026-11-19',
        '2026-11-20',
        '2026-11-21',
        '2026-11-22',
        '2026-11-23',
      ])

      fireEvent.click(pressNextDay(scroller))
      expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 11, 21))
      view.rerender(
        <CalendarStrip date={new Date(2026, 11, 21)} onChange={onChange} days={7} scroll={false} locale="en-US" />,
      )
      expect(renderedDays(scroller)).toEqual([
        '2026-11-18',
        '2026-11-19',
        '2026-11-20',
        '2026-11-21',
        '2026-11-22',
        '2026-11-23',
        '2026-11-24',
      ])
      expect(centerKey(scroller)).toBe('2026-11-21')
      expect(scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('21')
      expect(scroller.scrollLeft).toBe(0)
      expect(queue.frameCount).toBe(0)

      fireEvent.keyDown(scroller, { key: 'ArrowRight' })
      expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 11, 22))
      view.rerender(
        <CalendarStrip date={new Date(2026, 11, 22)} onChange={onChange} days={7} scroll={false} locale="en-US" />,
      )
      expect(renderedDays(scroller)[0]).toBe('2026-11-19')
      expect(renderedDays(scroller)[6]).toBe('2026-11-25')
      expect(centerKey(scroller)).toBe('2026-11-22')
      expect(scroller.scrollLeft).toBe(0)
      expect(queue.frameCount).toBe(0)

      // External controlled date changes recenter the fixed window and reset any scroll offset.
      scroller.scrollLeft = 120
      view.rerender(
        <CalendarStrip date={new Date(2026, 11, 25)} onChange={onChange} days={7} scroll={false} locale="en-US" />,
      )
      expect(renderedDays(scroller)).toEqual([
        '2026-11-22',
        '2026-11-23',
        '2026-11-24',
        '2026-11-25',
        '2026-11-26',
        '2026-11-27',
        '2026-11-28',
      ])
      expect(scroller.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('25')
      expect(scroller.scrollLeft).toBe(0)
      expect(queue.frameCount).toBe(0)
    })

    it('renders no today ring on the server snapshot', () => {
      const html = renderToString(<CalendarStrip date={new Date()} onChange={() => undefined} locale="en-US" />)
      expect(html).not.toContain('data-today="true"')
    })
  })
})
