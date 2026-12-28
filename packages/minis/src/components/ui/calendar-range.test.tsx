import { act, fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { dayKey, isSameDay } from '../../lib/calendar-date'
import { CalendarRange, calendarRangeVariants } from './calendar-range'
import type { CalendarRangeProps, CalendarRangeValue } from './calendar-range'
import { Field } from './field'

const TODAY = new Date(2026, 11, 20)
const FROM = new Date(2026, 11, 14)
const TO = new Date(2026, 11, 18)

function dayOf(container: HTMLElement, key: string): HTMLButtonElement {
  const day = container.querySelector<HTMLButtonElement>(`[data-slot="calendar-range-day"][data-day="${key}"]`)
  expect(day, `day ${key} should render`).not.toBeNull()
  return day as HTMLButtonElement
}

function tabStops(container: HTMLElement): HTMLButtonElement[] {
  return [...container.querySelectorAll<HTMLButtonElement>('[data-slot="calendar-range-day"]')].filter(
    (day) => day.getAttribute('tabindex') === '0',
  )
}

function cellOf(day: HTMLButtonElement): HTMLElement {
  return day.closest('[data-slot="calendar-range-cell"]') as HTMLElement
}

function indicatorOf(day: HTMLButtonElement): HTMLElement {
  const indicator = day.querySelector<HTMLElement>('[data-slot="calendar-range-day-indicator"]')
  expect(indicator, `indicator of ${day.dataset.day} should render`).not.toBeNull()
  return indicator as HTMLElement
}

/** The cell-layer range band span, or `null` when the cell paints no band. */
function bandOf(day: HTMLButtonElement): HTMLElement | null {
  return cellOf(day).querySelector<HTMLElement>('[data-slot="calendar-range-band"]')
}

function assertNoBorderClasses(...elements: Array<HTMLElement | null>): void {
  for (const element of elements) {
    expect(element, 'element should render').not.toBeNull()
    expect(element!.className.split(/\s+/).some((cls) => cls.includes('border'))).toBe(false)
  }
}

function ControlledRange({
  value,
  onValueChange,
  ...props
}: {
  value: CalendarRangeValue | null
  onValueChange?: (value: CalendarRangeValue) => void
} & Pick<CalendarRangeProps, 'locale' | 'weekStartsOn' | 'today'>) {
  return <CalendarRange value={value} onValueChange={onValueChange} today={TODAY} {...props} />
}

describe('CalendarRange', () => {
  it('renders the calendar-range slots with the caller class and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <CalendarRange
        ref={ref}
        defaultValue={{ from: FROM, to: TO }}
        className="max-w-sm"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const root = container.querySelector('[data-slot="calendar-range"]') as HTMLElement
    expect(root).not.toBeNull()
    expect(root.className).toContain('max-w-sm')
    expect(ref.current).toBe(root)
    // The public recipe keeps its header and title slots with the original
    // class strings, and the rendered header consumes them.
    expect(calendarRangeVariants().header()).toContain('justify-between')
    expect(calendarRangeVariants().header()).toContain('gap-space-2')
    expect(calendarRangeVariants().title()).toContain('text-size-subheadline-2')
    expect(calendarRangeVariants().title()).toContain('leading-subheadline-2')
    expect(calendarRangeVariants().title()).toContain('font-weight-2')
    expect(calendarRangeVariants().title()).toContain('text-foreground')
    const header = container.querySelector('[data-slot="calendar-range-header"]') as HTMLElement
    expect(header).not.toBeNull()
    expect(header.className).toContain('justify-between')
    expect(container.querySelector('[data-slot="calendar-range-title"]')).not.toBeNull()
    expect((container.querySelector('[data-slot="calendar-range-title"]') as HTMLElement).className).toContain(
      'text-size-subheadline-2',
    )
    expect(container.querySelector('[data-slot="calendar-range-grid"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="calendar-range-weekdays"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="calendar-range-row"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="calendar-range-cell"]')).not.toBeNull()
    // The day button is a full-cell hit target inside an h-control-lg cell.
    expect(calendarRangeVariants().cell()).toContain('h-control-lg')
    expect(calendarRangeVariants().day()).toContain('absolute inset-0')
    expect(calendarRangeVariants().day()).toContain('p-0.5')
  })

  it('starts a pending range on the first press', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-14'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const value = onValueChange.mock.calls[0]![0] as CalendarRangeValue
    expect(dayKey(value.from)).toBe('2026-11-14')
    expect(value.to).toBeUndefined()
    expect(value.from.getHours()).toBe(0)
    const pending = dayOf(container, '2026-11-14')
    expect(pending.dataset.range).toBe('start')
    expect(pending.dataset.selected).toBe('true')
    expect(pending.dataset.rangeEnd).toBeUndefined()
    expect(cellOf(pending).getAttribute('aria-selected')).toBe('true')
    expect(cellOf(dayOf(container, '2026-11-15')).getAttribute('aria-selected')).toBe('false')
  })

  it('completes an ascending range and marks start, middle and end', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-14'))
    fireEvent.click(dayOf(container, '2026-11-18'))
    expect(onValueChange).toHaveBeenCalledTimes(2)
    const value = onValueChange.mock.calls[1]![0] as CalendarRangeValue
    expect(dayKey(value.from)).toBe('2026-11-14')
    expect(dayKey(value.to as Date)).toBe('2026-11-18')
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-15').dataset.range).toBe('middle')
    expect(dayOf(container, '2026-11-16').dataset.range).toBe('middle')
    expect(dayOf(container, '2026-11-17').dataset.range).toBe('middle')
    expect(dayOf(container, '2026-11-18').dataset.range).toBe('end')
    expect(dayOf(container, '2026-11-13').dataset.range).toBeUndefined()
    expect(dayOf(container, '2026-11-19').dataset.range).toBeUndefined()
    for (const key of ['2026-11-14', '2026-11-15', '2026-11-16', '2026-11-17', '2026-11-18']) {
      expect(cellOf(dayOf(container, key)).getAttribute('aria-selected')).toBe('true')
    }
    expect(cellOf(dayOf(container, '2026-11-13')).getAttribute('aria-selected')).toBe('false')
    // The band paints the middle days on the cell layer; endpoints keep the
    // primary circular indicator.
    expect(bandOf(dayOf(container, '2026-11-14'))!.className).toContain('left-1/2')
    expect(bandOf(dayOf(container, '2026-11-15'))!.className).toContain('inset-x-0')
    expect(bandOf(dayOf(container, '2026-11-15'))!.className).toContain('bg-secondary')
    expect(bandOf(dayOf(container, '2026-11-18'))!.className).toContain('right-1/2')
    expect(indicatorOf(dayOf(container, '2026-11-14')).className).toContain('bg-primary')
    expect(indicatorOf(dayOf(container, '2026-11-18')).className).toContain('bg-primary')
    expect(indicatorOf(dayOf(container, '2026-11-15')).className).not.toContain('bg-secondary')
  })

  it('declares a multiselectable grid for a completed range', () => {
    const { container, getByRole } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 20), to: new Date(2026, 11, 22) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const grid = getByRole('grid', { name: 'December 2026' })
    expect(grid).toHaveAttribute('aria-multiselectable', 'true')
    const selectedCells = [...container.querySelectorAll('[role="gridcell"][aria-selected="true"]')]
    expect(selectedCells).toHaveLength(3)
    expect(
      selectedCells.map((cell) => cell.querySelector('[data-slot="calendar-range-day"]')?.getAttribute('data-day')),
    ).toEqual(['2026-11-20', '2026-11-21', '2026-11-22'])
  })

  it('swaps reversed endpoints so from <= to and displays the normalized range', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-18'))
    fireEvent.click(dayOf(container, '2026-11-14'))
    const value = onValueChange.mock.calls[1]![0] as CalendarRangeValue
    expect(dayKey(value.from)).toBe('2026-11-14')
    expect(dayKey(value.to as Date)).toBe('2026-11-18')
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-18').dataset.range).toBe('end')
  })

  it('treats a same-day second press as an equal range and marks both endpoints', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-16'))
    fireEvent.click(dayOf(container, '2026-11-16'))
    const value = onValueChange.mock.calls[1]![0] as CalendarRangeValue
    expect(dayKey(value.from)).toBe('2026-11-16')
    expect(dayKey(value.to as Date)).toBe('2026-11-16')
    const same = dayOf(container, '2026-11-16')
    expect(same.dataset.range).toBe('start')
    expect(same.dataset.rangeEnd).toBe('true')
    expect(same.dataset.selected).toBe('true')
    expect(indicatorOf(same).className).toContain('bg-primary')
    // A single-day range paints one circular indicator and no band.
    expect(bandOf(same)).toBeNull()
    expect(cellOf(same).getAttribute('aria-selected')).toBe('true')
  })

  it('restarts a pending range on the press after a complete range', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-14'))
    fireEvent.click(dayOf(container, '2026-11-18'))
    fireEvent.click(dayOf(container, '2026-11-22'))
    const value = onValueChange.mock.calls[2]![0] as CalendarRangeValue
    expect(dayKey(value.from)).toBe('2026-11-22')
    expect(value.to).toBeUndefined()
    expect(dayOf(container, '2026-11-14').dataset.range).toBeUndefined()
    expect(dayOf(container, '2026-11-22').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-22').dataset.selected).toBe('true')
  })

  it('normalizes controlled values and ignores updates until the caller changes them', () => {
    const onValueChange = vi.fn()
    const { container, rerender } = render(
      <ControlledRange value={{ from: TO, to: FROM }} onValueChange={onValueChange} locale="en-US" weekStartsOn={1} />,
    )
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-18').dataset.range).toBe('end')
    fireEvent.click(dayOf(container, '2026-11-22'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-22').dataset.range).toBeUndefined()

    rerender(
      <ControlledRange
        value={{ from: new Date(2027, 1, 10), to: new Date(2027, 1, 12) }}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe('February 2027')
    expect(dayOf(container, '2027-1-10').dataset.range).toBe('start')
    expect(dayOf(container, '2027-1-12').dataset.range).toBe('end')
  })

  it('renders no selection for null values and clears when a controlled value becomes null', () => {
    const view = render(<ControlledRange value={null} locale="en-US" weekStartsOn={1} />)
    expect(view.container.querySelectorAll('[data-selected="true"]')).toHaveLength(0)
    view.rerender(<ControlledRange value={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} />)
    expect(view.container.querySelectorAll('[data-selected="true"]')).toHaveLength(5)
    view.rerender(<ControlledRange value={null} locale="en-US" weekStartsOn={1} />)
    expect(view.container.querySelectorAll('[data-selected="true"]')).toHaveLength(0)
  })

  it('normalizes default values on mount and does not render a selection when omitted', () => {
    const { container } = render(
      <CalendarRange defaultValue={{ from: TO, to: FROM }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-18').dataset.range).toBe('end')
    const { container: empty } = render(<CalendarRange locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(empty.querySelectorAll('[data-selected="true"]')).toHaveLength(0)
  })

  it('keeps one tab stop: focused day, else the range start, else today, else the first of the month', () => {
    const { container } = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(tabStops(container)).toHaveLength(1)
    expect(tabStops(container)[0]!.dataset.day).toBe(dayKey(FROM))

    const { container: pending } = render(
      <CalendarRange defaultValue={{ from: FROM }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(tabStops(pending)[0]!.dataset.day).toBe(dayKey(FROM))

    const { container: todayStop } = render(<CalendarRange locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(tabStops(todayStop)[0]!.dataset.day).toBe(dayKey(TODAY))
    fireEvent.click(todayStop.querySelector('[aria-label="Previous month"]') as HTMLElement)
    expect(tabStops(todayStop)[0]!.dataset.day).toBe('2026-10-1')
  })

  it('focuses the focused day after roving so the tab stop follows', () => {
    const { container } = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const next = dayOf(container, '2026-11-21')
    fireEvent.focus(next)
    expect(tabStops(container)[0]).toBe(next)
  })

  it('navigates months with the header buttons without changing the value', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText, getByRole } = render(
      <CalendarRange
        defaultValue={{ from: FROM, to: TO }}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const grid = getByRole('grid', { name: 'December 2026' })
    const title = container.querySelector('[data-slot="calendar-range-title"]') as HTMLElement
    expect(title.id).not.toBe('')
    expect(grid.getAttribute('aria-labelledby')).toBe(title.id)
    expect(title.getAttribute('aria-live')).toBe('polite')
    fireEvent.click(getByLabelText('Previous month'))
    expect(title.textContent).toBe('November 2026')
    fireEvent.click(getByLabelText('Next month'))
    expect(container.querySelectorAll('[data-selected="true"]')).toHaveLength(5)
    fireEvent.click(getByLabelText('Next month'))
    expect(title.textContent).toBe('January 2027')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('blocks disabled endpoints but keeps a disabled middle day in the selected range', () => {
    const onValueChange = vi.fn()
    const isDateDisabled = (date: Date) => dayKey(date) === '2026-11-18' || dayKey(date) === '2026-11-22'
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: FROM, to: new Date(2026, 11, 20) }}
        isDateDisabled={isDateDisabled}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const disabled = dayOf(container, '2026-11-18')
    expect(disabled.dataset.range).toBe('middle')
    expect(disabled.dataset.disabled).toBe('true')
    expect(disabled.getAttribute('aria-disabled')).toBe('true')
    expect(cellOf(disabled).getAttribute('aria-selected')).toBe('true')
    // Disabled dims only the indicator; the band stays on the cell at full strength.
    expect(indicatorOf(disabled).className).toContain('opacity-disabled')
    expect(indicatorOf(disabled).className).not.toContain('bg-primary')
    expect(bandOf(disabled)!.className).toContain('bg-secondary')
    expect(bandOf(disabled)!.className.split(/\s+/)).not.toContain('opacity-disabled')
    fireEvent.click(disabled)
    fireEvent.keyDown(disabled, { key: 'Enter' })
    fireEvent.keyDown(disabled, { key: ' ' })
    // A disabled endpoint is blocked too.
    fireEvent.click(dayOf(container, '2026-11-22'))
    expect(onValueChange).not.toHaveBeenCalled()
    // A disabled day stays focusable in the roving path.
    fireEvent.keyDown(disabled, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-19'))
    fireEvent.click(dayOf(container, '2026-11-19'))
    fireEvent.click(dayOf(container, '2026-11-23'))
    expect(onValueChange).toHaveBeenCalledTimes(2)
    const value = onValueChange.mock.calls[1]![0] as CalendarRangeValue
    expect(dayKey(value.from)).toBe('2026-11-19')
    expect(dayKey(value.to as Date)).toBe('2026-11-23')
  })

  it('disables days outside inclusive minDate and maxDate bounds', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 10), to: new Date(2026, 11, 24) }}
        minDate={new Date(2026, 11, 10)}
        maxDate={new Date(2026, 11, 24)}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(dayOf(container, '2026-11-10').dataset.disabled).toBeUndefined()
    expect(dayOf(container, '2026-11-24').dataset.disabled).toBeUndefined()
    expect(dayOf(container, '2026-11-9').dataset.disabled).toBe('true')
    expect(dayOf(container, '2026-11-25').dataset.disabled).toBe('true')
    fireEvent.click(dayOf(container, '2026-11-25'))
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(dayOf(container, '2026-11-24'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dayKey((onValueChange.mock.calls[0]![0] as CalendarRangeValue).from)).toBe('2026-11-24')
  })

  it('disables navigation and every day when the root is disabled', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText } = render(
      <CalendarRange
        defaultValue={{ from: FROM, to: TO }}
        disabled
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const root = container.querySelector('[data-slot="calendar-range"]') as HTMLElement
    expect(root.dataset.disabled).toBe('true')
    expect((getByLabelText('Previous month') as HTMLButtonElement).disabled).toBe(true)
    expect((getByLabelText('Next month') as HTMLButtonElement).disabled).toBe(true)
    const disabledDays = container.querySelectorAll('[data-slot="calendar-range-day"][data-disabled="true"]')
    expect(disabledDays.length).toBe(container.querySelectorAll('[data-slot="calendar-range-day"]').length)
    fireEvent.click(dayOf(container, '2026-11-22'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('marks today independently of the range role and keeps the ring contained', () => {
    // The today ring stays on selected range days (owner 2026-12-28 override):
    // a selected endpoint keeps both the primary indicator and the ring.
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: TODAY, to: new Date(2026, 11, 22) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const today = dayOf(container, dayKey(TODAY))
    expect(today.dataset.today).toBe('true')
    expect(today.dataset.selected).toBe('true')
    expect(today.dataset.range).toBe('start')
    expect(today.getAttribute('aria-current')).toBe('date')
    const todayIndicator = indicatorOf(today)
    expect(todayIndicator.className).toContain('bg-primary')
    expect(todayIndicator.className).toContain('ring-2')
    expect(today.className.split(/\s+/).some((cls) => cls.includes('ring'))).toBe(false)

    const { container: middle } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 18), to: new Date(2026, 11, 22) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const middleToday = indicatorOf(dayOf(middle, dayKey(TODAY)))
    expect(middleToday.className).toContain('ring-2')
    expect(middleToday.className).not.toContain('bg-primary')

    const { container: pending } = render(
      <CalendarRange defaultValue={{ from: TODAY }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const pendingToday = indicatorOf(dayOf(pending, dayKey(TODAY)))
    expect(pendingToday.className).toContain('ring-2')
    expect(pendingToday.className).toContain('bg-primary')
    expect(bandOf(dayOf(pending, dayKey(TODAY)))).toBeNull()

    const { container: marker } = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const unselectedToday = dayOf(marker, dayKey(TODAY))
    expect(unselectedToday.dataset.today).toBe('true')
    expect(unselectedToday.dataset.selected).toBeUndefined()
    expect(unselectedToday.getAttribute('aria-current')).toBe('date')
    expect(indicatorOf(unselectedToday)).toHaveClass('ring-2')
  })

  it('rounds the band caps at the week row edges when the range wraps', () => {
    // December 2026, Monday first: Dec 13 is the Sunday closing its week row,
    // Dec 14 the Monday opening the next one.
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 11), to: new Date(2026, 11, 15) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const fridayStart = bandOf(dayOf(container, '2026-11-11'))!
    expect(fridayStart.className).toContain('left-1/2')
    expect(fridayStart.className).toContain('right-0')
    expect(fridayStart.className.split(/\s+/).some((cls) => cls.startsWith('rounded-'))).toBe(false)
    expect(bandOf(dayOf(container, '2026-11-12'))!.className).toContain('inset-x-0')
    // The Sunday midweek cell closes the visible row segment: rounded right.
    const sunday = bandOf(dayOf(container, '2026-11-13'))!
    expect(sunday.className).toContain('inset-x-0')
    expect(sunday.className).toContain('rounded-r-full')
    expect(sunday.className).not.toContain('rounded-l-full')
    // The Monday cell opens the next row segment: rounded left.
    const monday = bandOf(dayOf(container, '2026-11-14'))!
    expect(monday.className).toContain('inset-x-0')
    expect(monday.className).toContain('rounded-l-full')
    expect(monday.className).not.toContain('rounded-r-full')
    const tuesdayEnd = bandOf(dayOf(container, '2026-11-15'))!
    expect(tuesdayEnd.className).toContain('left-0')
    expect(tuesdayEnd.className).toContain('right-1/2')
    expect(tuesdayEnd.className.split(/\s+/).some((cls) => cls.startsWith('rounded-'))).toBe(false)
  })

  it('keeps interior band edges square so same-row bands touch seamlessly', () => {
    // Dec 8 (Tuesday) to Dec 13 (Sunday): one contiguous row segment, the last
    // column ends at the range end, so no cap rounds anywhere.
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 8), to: new Date(2026, 11, 13) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const keys = ['2026-11-8', '2026-11-9', '2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13']
    const bands = keys.map((key) => bandOf(dayOf(container, key))!)
    for (const band of bands) {
      expect(band.className.split(/\s+/).some((cls) => cls.startsWith('rounded-'))).toBe(false)
    }
    expect(bands[0]!.className).toContain('left-1/2')
    for (const band of bands.slice(1, -1)) expect(band.className).toContain('inset-x-0')
    expect(bands.at(-1)!.className).toContain('right-1/2')

    // A range starting on the last weekday column rounds its half-band right
    // and the continuing middle band rounds left on the next row.
    const wrapped = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 13), to: new Date(2026, 11, 16) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const sundayStart = bandOf(dayOf(wrapped.container, '2026-11-13'))!
    expect(sundayStart.className).toContain('rounded-r-full')
    expect(sundayStart.className).toContain('left-1/2')
    const mondayMiddle = bandOf(dayOf(wrapped.container, '2026-11-14'))!
    expect(mondayMiddle.className).toContain('rounded-l-full')
    expect(bandOf(dayOf(wrapped.container, '2026-11-16'))!.className).toContain('right-1/2')
  })

  it('renders the band as border-free and the day visuals without any border class', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 11), to: new Date(2026, 11, 15) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    assertNoBorderClasses(
      container.querySelector('[data-slot="calendar-range"]'),
      container.querySelector('[data-slot="calendar-range-grid"]'),
      container.querySelector('[data-slot="calendar-range-cell"]'),
      dayOf(container, '2026-11-11'),
      dayOf(container, '2026-11-13'),
      bandOf(dayOf(container, '2026-11-11')),
      bandOf(dayOf(container, '2026-11-13')),
      indicatorOf(dayOf(container, '2026-11-11')),
      indicatorOf(dayOf(container, '2026-11-13')),
      container.querySelector('[data-slot="calendar-range-weekday"]'),
    )
    // No root outer padding: overlays and callers own the outer spacing.
    expect(
      container
        .querySelector('[data-slot="calendar-range"]')!
        .className.split(/\s+/)
        .some((cls) => cls.startsWith('p-')),
    ).toBe(false)
  })

  it('renders no band for pending, single-day and empty ranges', () => {
    const { container } = render(<CalendarRange locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect([...container.querySelectorAll('[data-slot="calendar-range-band"]')]).toHaveLength(0)

    const { container: pending } = render(
      <CalendarRange defaultValue={{ from: new Date(2026, 11, 16) }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(pending.querySelectorAll('[data-slot="calendar-range-band"]')).toHaveLength(0)
    expect(indicatorOf(dayOf(pending, '2026-11-16')).className).toContain('bg-primary')
  })

  it('moves focus with arrows, Home/End, PageUp/PageDown and Shift year without selecting', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: FROM, to: TO }}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-15'))
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-21'))
    fireEvent.keyDown(dayOf(container, '2026-11-16'), { key: 'Home' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-14'))
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'End' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-20'))
    // Dec 1 is a Tuesday: one week up lands in November and updates the view.
    fireEvent.keyDown(dayOf(container, '2026-11-1'), { key: 'ArrowUp' })
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe('November 2026')
    expect(document.activeElement).toBe(dayOf(container, '2026-10-24'))
    fireEvent.keyDown(dayOf(container, '2026-10-24'), { key: 'PageDown' })
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe('December 2026')
    expect(document.activeElement).toBe(dayOf(container, '2026-11-24'))
    fireEvent.keyDown(dayOf(container, '2026-11-24'), { key: 'PageUp', shiftKey: true })
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe('December 2025')
    expect(document.activeElement).toBe(dayOf(container, '2025-11-24'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('clamps the day of month on PageUp/PageDown from January 31', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2027, 0, 31), to: new Date(2027, 0, 31) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    fireEvent.keyDown(dayOf(container, '2027-0-31'), { key: 'PageDown' })
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe('February 2027')
    expect(document.activeElement).toBe(dayOf(container, '2027-1-28'))
  })

  it('selects with Enter and Space through native button activation', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const day = dayOf(container, '2026-11-24')
    fireEvent.keyDown(day, { key: 'Enter' })
    fireEvent.keyDown(day, { key: ' ' })
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(day)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dayKey((onValueChange.mock.calls[0]![0] as CalendarRangeValue).from)).toBe('2026-11-24')
  })

  it('respects caller cancellation on onKeyDown', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: FROM, to: TO }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'Home') event.preventDefault()
        }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const day = dayOf(container, '2026-11-16')
    day.focus()
    fireEvent.keyDown(day, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(day)
    fireEvent.keyDown(day, { key: 'Home' })
    expect(document.activeElement).toBe(day)
    fireEvent.keyDown(day, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-23'))
  })

  it('formats labels with locale and follows weekStartsOn', () => {
    const { container } = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="ru-RU" weekStartsOn={1} today={TODAY} />,
    )
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toContain('декабрь')
    const mondayLabels = [...container.querySelectorAll('[data-slot="calendar-range-weekday"]')].map(
      (cell) => cell.textContent,
    )
    const expected = [1, 2, 3, 4, 5, 6, 0].map((weekday) =>
      new Intl.DateTimeFormat('ru-RU', { weekday: 'narrow' }).format(new Date(2026, 11, 20 + weekday)),
    )
    expect(mondayLabels).toEqual(expected)
    expect(dayOf(container, dayKey(FROM)).getAttribute('aria-label')).toContain('декабря')

    const { container: sunday } = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="ru-RU" weekStartsOn={0} today={TODAY} />,
    )
    const sundayLabels = [...sunday.querySelectorAll('[data-slot="calendar-range-weekday"]')].map(
      (cell) => cell.textContent,
    )
    expect(sundayLabels[0]).toBe(mondayLabels[6])
    expect(sundayLabels.at(-1)).toBe(mondayLabels[5])
  })

  it('names the group from the Field label and merges the field state', () => {
    const { getByRole } = render(
      <Field label="Stay dates" error="Required">
        <CalendarRange id="stay" defaultValue={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} today={TODAY} />
      </Field>,
    )
    const group = getByRole('group', { name: 'Stay dates' })
    expect(group.id).toBe('stay')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('aria-describedby')).not.toBeNull()
  })

  it('forwards ref and onBlur and keeps week rows for the displayed month', () => {
    const ref = createRef<HTMLDivElement>()
    const onBlur = vi.fn()
    const { container } = render(
      <CalendarRange
        ref={ref}
        defaultValue={{ from: FROM, to: TO }}
        onBlur={onBlur}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(container.querySelectorAll('[data-slot="calendar-range-row"]')).toHaveLength(5)
    expect(container.querySelectorAll('[role="gridcell"]')).toHaveLength(35)
    const weekdays = container.querySelector('[data-slot="calendar-range-weekdays"]') as HTMLElement
    expect(weekdays.getAttribute('aria-hidden')).toBe('true')
    fireEvent.blur(container.querySelector('[data-slot="calendar-range"]') as HTMLElement)
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(ref.current).toBe(container.querySelector('[data-slot="calendar-range"]'))
  })
})

describe('CalendarRange pins and day types', () => {
  const RANGE = { from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) }
  const DAY_TYPES = {
    weekend: { color: 'rgb(1, 2, 3)', background: 'rgb(4, 5, 6)' },
  }

  function dotOf(day: HTMLButtonElement): HTMLElement {
    const pin = day.querySelector<HTMLElement>('[data-slot="calendar-range-pin"]')
    expect(pin, `pin span of ${day.dataset.day} should render`).not.toBeNull()
    const badge = pin!.querySelector<HTMLElement>('[data-slot="badge"]')
    expect(badge, 'pin dot should render').not.toBeNull()
    return badge as HTMLElement
  }

  it('renders the endpoint dot contrast and keeps custom colors', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        pins={[new Date(2026, 11, 14), { date: new Date(2026, 11, 16), type: 'mid' }]}
        pinTypes={{ mid: { color: 'rgb(1, 2, 3)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    // The start endpoint carries the contrast dot on its primary indicator.
    const startDot = dotOf(dayOf(container, dayKey(new Date(2026, 11, 14))))
    expect(startDot.className).toContain('bg-primary-foreground')
    // A typed color stays custom on the endpoint.
    const custom = render(
      <CalendarRange
        defaultValue={RANGE}
        pins={[{ date: new Date(2026, 11, 14), type: 'event' }]}
        pinTypes={{ event: { color: 'rgb(7, 8, 9)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const eventDot = dotOf(dayOf(custom.container, dayKey(new Date(2026, 11, 14))))
    expect(eventDot.style.backgroundColor).toBe('rgb(7, 8, 9)')
    expect(eventDot.className).not.toContain('bg-primary-foreground')
    // A middle day keeps the band and the default kit dot without contrast.
    const middleDay = dayOf(container, dayKey(new Date(2026, 11, 16)))
    expect(bandOf(middleDay)).not.toBeNull()
    const middleDot = dotOf(middleDay)
    expect(middleDot.className).not.toContain('bg-primary-foreground')
    expect(middleDot.style.backgroundColor).toBe('rgb(1, 2, 3)')
  })

  it('applies day-type colors by range role: endpoints ignore, middle keeps color, unselected both', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        dayType={(date) => (date.getDate() % 2 === 0 ? 'weekend' : undefined)}
        dayTypes={DAY_TYPES}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    // Even days inside the range: 14 (start), 16 (middle), 18 (end).
    const start = dayOf(container, dayKey(new Date(2026, 11, 14)))
    expect(start).toHaveAttribute('data-day-type', 'weekend')
    expect(indicatorOf(start).style.color).toBe('')
    expect(indicatorOf(start).style.backgroundColor).toBe('')
    expect(indicatorOf(start).className).toContain('bg-primary')

    const middle = dayOf(container, dayKey(new Date(2026, 11, 16)))
    const middleIndicator = indicatorOf(middle)
    expect(middleIndicator.style.color).toBe('rgb(1, 2, 3)')
    expect(middleIndicator.style.backgroundColor).toBe('')
    expect(bandOf(middle)).not.toBeNull()

    const end = dayOf(container, dayKey(new Date(2026, 11, 18)))
    expect(indicatorOf(end).style.color).toBe('')

    // An unselected odd day stays untyped; another even day takes both colors.
    const outside = dayOf(container, dayKey(new Date(2026, 11, 21)))
    expect(outside.getAttribute('data-day-type')).toBeNull()
    expect(indicatorOf(outside).style.color).toBe('')
    const typed = dayOf(container, dayKey(new Date(2026, 11, 24)))
    expect(typed).toHaveAttribute('data-day-type', 'weekend')
    expect(indicatorOf(typed).style.color).toBe('rgb(1, 2, 3)')
    expect(indicatorOf(typed).style.backgroundColor).toBe('rgb(4, 5, 6)')
  })

  it('keeps typed colors under disabled middle opacity and the today ring independent', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        dayType={(date) => (date.getDate() % 2 === 0 ? 'weekend' : undefined)}
        dayTypes={DAY_TYPES}
        isDateDisabled={(date) => isSameDay(date, new Date(2026, 11, 16))}
        today={new Date(2026, 11, 16)}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    const middle = dayOf(container, dayKey(new Date(2026, 11, 16)))
    const indicator = indicatorOf(middle)
    expect(indicator.style.color).toBe('rgb(1, 2, 3)')
    expect(indicator.className).toContain('opacity-disabled')
    expect(bandOf(middle)).not.toBeNull()
    // The today ring is independent of the typed color and the range role.
    expect(indicator.className).toContain('ring-2')
    expect(indicator.className).toContain('ring-ring')
  })
})

describe('CalendarRange highlight colors', () => {
  const RANGE = { from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) }
  const START = dayKey(new Date(2026, 11, 14))
  const MIDDLE = dayKey(new Date(2026, 11, 16))
  const END = dayKey(new Date(2026, 11, 18))

  function inlineOf(element: HTMLElement): { color: string; backgroundColor: string } {
    return { color: element.style.color, backgroundColor: element.style.backgroundColor }
  }

  it('keeps the default output free of inline styles', () => {
    const { container } = render(<CalendarRange defaultValue={RANGE} locale="en-US" weekStartsOn={1} today={TODAY} />)
    for (const key of [START, MIDDLE, END]) {
      const day = dayOf(container, key)
      expect(inlineOf(indicatorOf(day))).toEqual({ color: '', backgroundColor: '' })
    }
    const band = bandOf(dayOf(container, MIDDLE)) as HTMLElement
    expect(band.style.backgroundColor).toBe('')
    // The band keeps its secondary token from the recipe.
    expect(band.className).toContain('bg-secondary')
  })

  it('applies rangeColor to filled indicators only', () => {
    const { container } = render(
      <CalendarRange defaultValue={RANGE} rangeColor="rgb(1, 2, 3)" locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(inlineOf(indicatorOf(dayOf(container, START))).backgroundColor).toBe('rgb(1, 2, 3)')
    expect(inlineOf(indicatorOf(dayOf(container, END))).backgroundColor).toBe('rgb(1, 2, 3)')
    // Middle indicators stay transparent behind the band.
    expect(inlineOf(indicatorOf(dayOf(container, MIDDLE))).backgroundColor).toBe('')

    const single = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 16), to: new Date(2026, 11, 16) }}
        rangeColor="rgb(1, 2, 3)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(inlineOf(indicatorOf(dayOf(single.container, MIDDLE))).backgroundColor).toBe('rgb(1, 2, 3)')

    const pending = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 20) }}
        rangeColor="rgb(1, 2, 3)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(inlineOf(indicatorOf(dayOf(pending.container, dayKey(new Date(2026, 11, 20))))).backgroundColor).toBe(
      'rgb(1, 2, 3)',
    )
  })

  it('paints the middle band spans with rangeBackground across a week wrap', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 19), to: new Date(2026, 11, 22) }}
        rangeBackground="rgb(4, 5, 6)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    for (const key of [dayKey(new Date(2026, 11, 20)), dayKey(new Date(2026, 11, 21))]) {
      const band = bandOf(dayOf(container, key)) as HTMLElement
      expect(band).not.toBeNull()
      expect(band.style.backgroundColor).toBe('rgb(4, 5, 6)')
    }
    // A single-day range paints no band span, with or without a custom color.
    const single = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 16), to: new Date(2026, 11, 16) }}
        rangeBackground="rgb(4, 5, 6)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(bandOf(dayOf(single.container, MIDDLE))).toBeNull()
  })

  it('preserves custom highlight colors when navigating a range across a month boundary', () => {
    const from = new Date(2026, 11, 30)
    const to = new Date(2027, 0, 2)
    const rangeColor = 'rgb(1, 2, 3)'
    const rangeBackground = 'rgb(4, 5, 6)'
    const rangeForeground = 'rgb(7, 8, 9)'
    const { container, getByLabelText } = render(
      <CalendarRange
        defaultValue={{ from, to }}
        rangeColor={rangeColor}
        rangeBackground={rangeBackground}
        rangeForeground={rangeForeground}
        locale="en-US"
        weekStartsOn={5}
        today={TODAY}
      />,
    )

    const start = dayOf(container, dayKey(from))
    expect(inlineOf(indicatorOf(start))).toEqual({ color: rangeForeground, backgroundColor: rangeColor })
    expect(bandOf(start)?.style.backgroundColor).toBe(rangeBackground)
    const decemberMiddle = dayOf(container, dayKey(new Date(2026, 11, 31)))
    expect(inlineOf(indicatorOf(decemberMiddle))).toEqual({ color: rangeForeground, backgroundColor: '' })
    expect(bandOf(decemberMiddle)?.style.backgroundColor).toBe(rangeBackground)

    fireEvent.click(getByLabelText('Next month'))

    const januaryMiddle = dayOf(container, dayKey(new Date(2027, 0, 1)))
    expect(inlineOf(indicatorOf(januaryMiddle))).toEqual({ color: rangeForeground, backgroundColor: '' })
    expect(bandOf(januaryMiddle)?.style.backgroundColor).toBe(rangeBackground)
    const end = dayOf(container, dayKey(to))
    expect(inlineOf(indicatorOf(end))).toEqual({ color: rangeForeground, backgroundColor: rangeColor })
    expect(bandOf(end)?.style.backgroundColor).toBe(rangeBackground)
  })

  it('applies rangeForeground to filled states and middle day numbers', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeColor="rgb(1, 2, 3)"
        rangeBackground="rgb(4, 5, 6)"
        rangeForeground="rgb(7, 8, 9)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(inlineOf(indicatorOf(dayOf(container, START))).color).toBe('rgb(7, 8, 9)')
    expect(inlineOf(indicatorOf(dayOf(container, END))).color).toBe('rgb(7, 8, 9)')
    expect(inlineOf(indicatorOf(dayOf(container, MIDDLE))).color).toBe('rgb(7, 8, 9)')
  })

  it('resolves the middle text color from rangeForeground, then dayTypes.color', () => {
    const dayType = () => 'weekend' as const
    const beaten = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeForeground="rgb(7, 8, 9)"
        dayType={dayType}
        dayTypes={{ weekend: { color: 'rgb(0, 0, 1)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(inlineOf(indicatorOf(dayOf(beaten.container, MIDDLE))).color).toBe('rgb(7, 8, 9)')

    const fallback = render(
      <CalendarRange
        defaultValue={RANGE}
        dayType={dayType}
        dayTypes={{ weekend: { color: 'rgb(0, 0, 1)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(inlineOf(indicatorOf(dayOf(fallback.container, MIDDLE))).color).toBe('rgb(0, 0, 1)')
  })

  it('keeps dayTypes ignored on filled endpoints even with custom colors', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeColor="rgb(1, 2, 3)"
        dayType={() => 'weekend'}
        dayTypes={{ weekend: { color: 'rgb(0, 0, 1)', background: 'rgb(2, 2, 2)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const start = indicatorOf(dayOf(container, START))
    expect(start.style.backgroundColor).toBe('rgb(1, 2, 3)')
    // No rangeForeground and no day-type color: the class token stays.
    expect(start.style.color).toBe('')
    expect(start.className).toContain('text-primary-foreground')
  })

  it('falls the endpoint contrast pin dot back to rangeForeground while custom pinTypes win', () => {
    const withFallback = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeForeground="rgb(7, 8, 9)"
        pins={[new Date(2026, 11, 14)]}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const startDot = withFallback.container.querySelector<HTMLElement>(
      `[data-day="${START}"] [data-slot="calendar-range-pin"] [data-slot="badge"]`,
    ) as HTMLElement
    expect(startDot.style.backgroundColor).toBe('rgb(7, 8, 9)')
    expect(startDot.className).not.toContain('bg-primary-foreground')

    const custom = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeForeground="rgb(7, 8, 9)"
        pins={[{ date: new Date(2026, 11, 14), type: 'event' }]}
        pinTypes={{ event: { color: 'rgb(1, 1, 2)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const customDot = custom.container.querySelector<HTMLElement>(
      `[data-day="${START}"] [data-slot="calendar-range-pin"] [data-slot="badge"]`,
    ) as HTMLElement
    expect(customDot.style.backgroundColor).toBe('rgb(1, 1, 2)')

    // Without rangeForeground the contrast class stays (previous behavior).
    const contrast = render(
      <CalendarRange
        defaultValue={RANGE}
        pins={[new Date(2026, 11, 14)]}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const contrastDot = contrast.container.querySelector<HTMLElement>(
      `[data-day="${START}"] [data-slot="calendar-range-pin"] [data-slot="badge"]`,
    ) as HTMLElement
    expect(contrastDot.className).toContain('bg-primary-foreground')

    // A pin outside the range is unaffected by the highlight colors.
    const outside = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeForeground="rgb(7, 8, 9)"
        pins={[new Date(2026, 11, 22)]}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const outsideDot = outside.container.querySelector<HTMLElement>(
      `[data-day="${dayKey(new Date(2026, 11, 22))}"] [data-slot="calendar-range-pin"] [data-slot="badge"]`,
    ) as HTMLElement
    expect(outsideDot.style.backgroundColor).toBe('')
    expect(outsideDot.className).not.toContain('bg-primary-foreground')
  })

  it('keeps disabled middle opacity, today ring and range marks unchanged under colors', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeColor="rgb(1, 2, 3)"
        rangeBackground="rgb(4, 5, 6)"
        rangeForeground="rgb(7, 8, 9)"
        isDateDisabled={(date) => isSameDay(date, new Date(2026, 11, 16))}
        today={new Date(2026, 11, 20)}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    const middleDay = dayOf(container, MIDDLE)
    const middle = indicatorOf(middleDay)
    expect(middle.style.color).toBe('rgb(7, 8, 9)')
    expect(middle.className).toContain('opacity-disabled')
    expect((bandOf(middleDay) as HTMLElement).style.backgroundColor).toBe('rgb(4, 5, 6)')
    // The today ring stays on its day, independent of the highlight.
    const today = indicatorOf(dayOf(container, dayKey(new Date(2026, 11, 20))))
    expect(today.className).toContain('ring-2')
    // Range marks and ARIA selection are unchanged.
    expect(dayOf(container, START)).toHaveAttribute('data-range', 'start')
    expect(dayOf(container, MIDDLE)).toHaveAttribute('data-range', 'middle')
    expect(dayOf(container, END)).toHaveAttribute('data-range', 'end')
    expect(container.querySelector('[data-slot="calendar-range-grid"]')).toHaveAttribute('aria-multiselectable', 'true')
  })

  it('updates the applied styles on rerender with changed colors', () => {
    const view = render(
      <CalendarRange defaultValue={RANGE} rangeColor="rgb(1, 2, 3)" locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const start = indicatorOf(dayOf(view.container, START))
    expect(start.style.backgroundColor).toBe('rgb(1, 2, 3)')
    view.rerender(
      <CalendarRange defaultValue={RANGE} rangeColor="rgb(9, 9, 9)" locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(indicatorOf(dayOf(view.container, START)).style.backgroundColor).toBe('rgb(9, 9, 9)')
    view.rerender(<CalendarRange defaultValue={RANGE} locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(indicatorOf(dayOf(view.container, START)).style.backgroundColor).toBe('')
  })
})

describe('CalendarRange highlight band on endpoint cells', () => {
  const RANGE = { from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) }
  const START = dayKey(new Date(2026, 11, 14))
  const MIDDLE = dayKey(new Date(2026, 11, 16))
  const END = dayKey(new Date(2026, 11, 18))

  it('paints the endpoint half-band spans with rangeBackground like the middle', () => {
    const { container } = render(
      <CalendarRange
        defaultValue={RANGE}
        rangeBackground="rgb(4, 5, 6)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    // The completed range paints half segments on the endpoint cells and full
    // segments on middle cells; every band span takes the custom background.
    for (const key of [START, MIDDLE, END]) {
      const band = bandOf(dayOf(container, key)) as HTMLElement
      expect(band, `band of ${key} should render`).not.toBeNull()
      expect(band.style.backgroundColor).toBe('rgb(4, 5, 6)')
    }
    // The endpoint indicators keep the recipe primary fill (no rangeColor).
    expect(indicatorOf(dayOf(container, START)).style.backgroundColor).toBe('')
  })

  it('keeps endpoint band spans style-free without rangeBackground', () => {
    const { container } = render(<CalendarRange defaultValue={RANGE} locale="en-US" weekStartsOn={1} today={TODAY} />)
    for (const key of [START, MIDDLE, END]) {
      expect(((bandOf(dayOf(container, key)) ?? null) as HTMLElement | null)?.style.backgroundColor).toBe('')
    }
  })

  it('paints no band span for pending and single-day ranges even with rangeBackground', () => {
    const pending = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 20) }}
        rangeBackground="rgb(4, 5, 6)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(bandOf(dayOf(pending.container, dayKey(new Date(2026, 11, 20))))).toBeNull()

    const single = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 16), to: new Date(2026, 11, 16) }}
        rangeBackground="rgb(4, 5, 6)"
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(bandOf(dayOf(single.container, MIDDLE))).toBeNull()
  })
})

describe('CalendarRange live today', () => {
  it('marks the real current day when today is omitted and starts on its month', () => {
    const now = new Date()
    const { container } = render(<CalendarRange locale="en-US" weekStartsOn={1} />)
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe(
      new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now),
    )
    const today = container.querySelector(`[data-slot="calendar-range-day"][data-day="${dayKey(now)}"]`)
    expect(today).not.toBeNull()
    expect(today!.getAttribute('data-today')).toBe('true')
  })

  it('renders the documented fallback month and no today marker on the server snapshot', () => {
    const html = renderToString(<CalendarRange locale="en-US" weekStartsOn={1} />)
    expect(html).toContain('January 2000')
    expect(html).not.toContain('data-today="true"')
    expect(html).not.toContain('aria-current="date"')
  })

  it('moves the today ring across local midnight without a fixed prop', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 59, 30))
      const { container } = render(<CalendarRange locale="en-US" weekStartsOn={1} />)
      expect(container.querySelector('[data-day="2026-5-15"]')!.getAttribute('data-today')).toBe('true')
      act(() => {
        vi.advanceTimersByTime(31_000)
      })
      expect(container.querySelector('[data-day="2026-5-15"]')!.getAttribute('data-today')).toBeNull()
      expect(container.querySelector('[data-day="2026-5-16"]')!.getAttribute('data-today')).toBe('true')
    } finally {
      vi.useRealTimers()
    }
  })
})
