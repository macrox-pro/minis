import { fireEvent, render } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { CalendarStrip, calendarStripVariants } from './calendar-strip'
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
  it('offsets the focus ring from the today ring', () => {
    const { container } = render(<CalendarStrip date={date} onChange={() => undefined} today={date} />)
    const day = container.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement
    const classes = day.className.split(/\s+/)

    expect(classes).toContain('focus-visible:ring-2')
    expect(classes).toContain('focus-visible:ring-offset-2')
    expect(classes).toContain('focus-visible:ring-offset-background')
  })

  it('pads the scroller so the today and focus rings stay un-clipped in both scroll modes', () => {
    // The scroller padding keeps the outside-painted 2px rings (focus adds a
    // 2px offset) inside the scrollport at the content and scroll edges.
    const { container } = render(<CalendarStrip date={date} onChange={() => undefined} today={date} />)
    expect(container.firstElementChild!.className).toContain('p-space-1')
    expect(calendarStripVariants().base()).toContain('p-space-1')
    expect(calendarStripVariants().base()).toContain('overflow-x-auto')

    const staticStrip = render(<CalendarStrip date={date} onChange={() => undefined} scroll={false} today={date} />)
    expect(staticStrip.container.firstElementChild!.className).toContain('p-space-1')
    expect(staticStrip.container.firstElementChild!.className).toContain('overflow-x-hidden')
    // The today ring design stays outside-painted.
    const todayDay = staticStrip.container.querySelector(
      '[data-slot="calendar-strip-day"][data-today="true"]',
    ) as HTMLElement
    expect(todayDay.className.split(/\s+/)).toContain('ring-2')
  })

  it('renders a horizontal date strip with weekday and day-of-month', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(<CalendarStrip date={date} onChange={() => undefined} ref={ref} locale="en-US" />)
    const el = container.firstElementChild as HTMLDivElement
    expect(el).toHaveAttribute('data-slot', 'calendar-strip')
    expect(el.className).toBe(calendarStripVariants().base())
    expect(ref.current).toBe(el)
    const days = el.querySelectorAll('[data-slot="calendar-strip-day"]')
    expect(days.length).toBeGreaterThan(7)
    expect(el.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('20')
    expect(el.querySelector('[data-slot="calendar-strip-weekday"] [data-slot="caption"]')).not.toBeNull()
    expect(el.className).toContain('overflow-x-auto')
    expect(el.className).toContain('scrollbar-none')
  })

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

  it('keeps the catalog selection callback named onChange', () => {
    const onChange = vi.fn()
    render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    expect(onChange).not.toHaveBeenCalled()
    const strip = document.querySelector('[data-slot="calendar-strip"]') as HTMLElement
    fireEvent.keyDown(strip, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledTimes(1)
    const value = onChange.mock.calls[0]?.[0] as Date
    expect(value.getDate()).toBe(21)
  })

  it('does not change the selected date when the strip is swiped', () => {
    const onChange = vi.fn()
    const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    const el = container.firstElementChild as HTMLDivElement
    fireEvent.pointerDown(el, { clientX: 80 })
    fireEvent.pointerMove(el, { clientX: 20, buttons: 1 })
    fireEvent.click(el.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement, { detail: 1 })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('accepts a keyboard click after a pointer hover', () => {
    const onChange = vi.fn()
    const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    const el = container.firstElementChild as HTMLDivElement
    fireEvent.pointerMove(el, { clientX: 20 })
    fireEvent.click(el.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement)
    expect(onChange).toHaveBeenCalledTimes(1)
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

  it('moves the selected date with arrow keys', () => {
    const onChange = vi.fn()
    const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    fireEvent.keyDown(container.firstElementChild as HTMLElement, { key: 'ArrowRight' })
    const next = onChange.mock.calls[0]?.[0] as Date
    expect(next.getDate()).toBe(21)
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
    for (const day of pinned) {
      if (day.getAttribute('data-today') === 'true') continue
      expect(day.className.split(/\s+/)).not.toContain('ring-2')
    }
    const todayButton = container.querySelector('[data-today="true"]') as HTMLElement
    expect(todayButton.className.split(/\s+/)).toContain('ring-2')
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
    expect(fixed.container.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent(
      '20',
    )
    expect((fixed.container.firstElementChild as HTMLElement).className).toContain('overflow-x-hidden')
    expect((fixed.container.firstElementChild as HTMLElement).className).not.toContain('overflow-x-auto')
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

  it('shows the selected date in CalendarStrip stories and updates it after a day press', () => {
    const view = render(<CalendarStripDemo locale="en-US" />)
    expect(view.getByText(/December 20, 2026/)).toBeVisible()
    const selected = view.container.querySelector('[aria-pressed="true"]') as HTMLElement
    const next = selected.parentElement?.nextElementSibling?.querySelector(
      '[data-slot="calendar-strip-day"]',
    ) as HTMLElement
    fireEvent.click(next)
    expect(view.getByText(/December 21, 2026/)).toBeVisible()
    view.unmount()

    const five = render(<CalendarStripDemo days={5} locale="en-US" />)
    expect(five.container.querySelector('[data-slot="text"]')).not.toBeNull()
    five.unmount()

    const pins = render(
      <CalendarStripDemo
        locale="en-US"
        pins={[new Date(2026, 11, 20), new Date(2026, 11, 22)]}
        today={new Date(2026, 11, 22)}
      />,
    )
    expect(pins.getByText(/December 20, 2026/)).toBeVisible()
    pins.unmount()

    const off = render(<CalendarStripDemo locale="en-US" scroll={false} />)
    expect(off.container.querySelectorAll('[data-slot="calendar-strip-day"]')).toHaveLength(7)
    expect(off.getByText(/December 20, 2026/)).toBeVisible()
  })

  it('respects cancellation before moving the date with arrow keys', () => {
    const onChange = vi.fn()
    const { getByRole } = render(
      <CalendarStrip date={date} onChange={onChange} onKeyDown={(event) => event.preventDefault()} />,
    )
    fireEvent.keyDown(getByRole('button', { pressed: true }), { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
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
  it('resolves single and mixed pins by local day with last entry and default color fallback', () => {
    const next = new Date(2026, 11, 21)
    const pinTypes = { default: { color: 'blue' }, a: { color: 'red' } }
    const props = { date, onChange: vi.fn(), pinTypes }
    const { container, rerender } = render(<CalendarStrip {...props} pins={{ date, type: 'a' }} />)
    const dots = () => container.querySelectorAll<HTMLElement>('[data-slot=badge]')
    expect(dots()[0]?.style.backgroundColor).toBe('red')
    rerender(
      <CalendarStrip
        {...props}
        pins={[date, { date: new Date(2026, 11, 20, 15), type: 'a' }, { date: next, type: 'missing' }]}
      />,
    )
    expect([...dots()].map((dot) => dot.style.backgroundColor)).toEqual(['red', 'blue'])
    rerender(<CalendarStrip {...props} pins={date} />)
    expect(dots()[0]?.style.backgroundColor).toBe('blue')
    rerender(<CalendarStrip {...props} pins={{ date }} pinTypes={{}} />)
    expect(dots()[0]?.style.backgroundColor).toBe('')
    rerender(<CalendarStrip {...props} pins={[]} />)
    expect(dots()).toHaveLength(0)
    expect(props.onChange).not.toHaveBeenCalled()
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
