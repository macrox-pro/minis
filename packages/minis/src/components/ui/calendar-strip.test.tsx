import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { CalendarStrip, calendarStripVariants } from './calendar-strip'

const date = new Date(2026, 11, 20)

describe('CalendarStrip', () => {
  it('renders a horizontal date strip with weekday and day-of-month', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(<CalendarStrip date={date} onChange={() => undefined} ref={ref} locale="en-US" />)
    const el = container.firstElementChild as HTMLDivElement
    expect(el).toHaveAttribute('data-slot', 'calendar-strip')
    expect(el.className).toBe(calendarStripVariants())
    expect(ref.current).toBe(el)
    const days = el.querySelectorAll('[data-slot="calendar-strip-day"]')
    expect(days).toHaveLength(7)
    expect(el.querySelector('[aria-pressed="true"] [data-slot="calendar-strip-date"]')).toHaveTextContent('20')
    expect(el.querySelector('[data-slot="calendar-strip-weekday"]')).not.toBeNull()
  })

  it('commits the pressed day through onChange', () => {
    const onChange = vi.fn()
    const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    const days = container.querySelectorAll('[data-slot="calendar-strip-day"]')
    fireEvent.click(days[0] as HTMLElement)
    expect(onChange).toHaveBeenCalledTimes(1)
    const next = onChange.mock.calls[0]?.[0] as Date
    expect(next.getDate()).toBe(17)
  })

  it('does not change the selected date when the strip is swiped', () => {
    const onChange = vi.fn()
    const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    const el = container.firstElementChild as HTMLDivElement
    fireEvent.pointerDown(el, { clientX: 80 })
    fireEvent.pointerMove(el, { clientX: 20 })
    fireEvent.pointerUp(el, { clientX: 20 })
    fireEvent.click(el.querySelector('[data-slot="calendar-strip-day"]') as HTMLElement)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('moves the selected date with arrow keys', () => {
    const onChange = vi.fn()
    const { container } = render(<CalendarStrip date={date} onChange={onChange} locale="en-US" />)
    fireEvent.keyDown(container.firstElementChild as HTMLElement, { key: 'ArrowRight' })
    const next = onChange.mock.calls[0]?.[0] as Date
    expect(next.getDate()).toBe(21)
  })
})
