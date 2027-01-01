import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { dayKey } from '../../lib/calendar-date'
import { CalendarRange } from './calendar-range'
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

function pinDotOf(day: HTMLButtonElement): HTMLElement {
  const badge = day.querySelector<HTMLElement>('[data-slot="calendar-range-pin"] [data-slot="badge"]')
  expect(badge, 'pin dot should render').not.toBeNull()
  return badge as HTMLElement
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
  it('accepts per-range previous and next month labels', () => {
    const { getByLabelText } = render(
      <CalendarRange previousMonthLabel="Earlier range month" nextMonthLabel="Later range month" today={TODAY} />,
    )

    expect(getByLabelText('Earlier range month')).toBeInTheDocument()
    expect(getByLabelText('Later range month')).toBeInTheDocument()
  })

  it('starts a pending range, completes it in ascending order and marks start, middle and end', () => {
    const onValueChange = vi.fn()
    const { container, getByRole } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-14'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const pending = onValueChange.mock.calls[0]![0] as CalendarRangeValue
    expect(dayKey(pending.from)).toBe('2026-11-14')
    expect(pending.to).toBeUndefined()
    expect(pending.from.getHours()).toBe(0)
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-14').dataset.selected).toBe('true')
    expect(dayOf(container, '2026-11-14').dataset.rangeEnd).toBeUndefined()
    expect(cellOf(dayOf(container, '2026-11-14')).getAttribute('aria-selected')).toBe('true')
    expect(cellOf(dayOf(container, '2026-11-15')).getAttribute('aria-selected')).toBe('false')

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

    const grid = getByRole('grid', { name: 'December 2026' })
    expect(grid).toHaveAttribute('aria-multiselectable', 'true')
    const selectedCells = [...container.querySelectorAll('[role="gridcell"][aria-selected="true"]')]
    expect(selectedCells).toHaveLength(5)
    expect(
      selectedCells.map((cell) => cell.querySelector('[data-slot="calendar-range-day"]')?.getAttribute('data-day')),
    ).toEqual(['2026-11-14', '2026-11-15', '2026-11-16', '2026-11-17', '2026-11-18'])
  })

  it('normalizes reversed and equal ranges and restarts after a complete range', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <CalendarRange onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-18'))
    fireEvent.click(dayOf(container, '2026-11-14'))
    const reversed = onValueChange.mock.calls[1]![0] as CalendarRangeValue
    expect(dayKey(reversed.from)).toBe('2026-11-14')
    expect(dayKey(reversed.to as Date)).toBe('2026-11-18')
    expect(dayOf(container, '2026-11-14').dataset.range).toBe('start')
    expect(dayOf(container, '2026-11-18').dataset.range).toBe('end')

    fireEvent.click(dayOf(container, '2026-11-22'))
    const restarted = onValueChange.mock.calls[2]![0] as CalendarRangeValue
    expect(dayKey(restarted.from)).toBe('2026-11-22')
    expect(restarted.to).toBeUndefined()
    expect(dayOf(container, '2026-11-14').dataset.range).toBeUndefined()
    expect(dayOf(container, '2026-11-22').dataset.range).toBe('start')

    const equalChange = vi.fn()
    const equal = render(<CalendarRange onValueChange={equalChange} locale="en-US" weekStartsOn={1} today={TODAY} />)
    fireEvent.click(dayOf(equal.container, '2026-11-16'))
    fireEvent.click(dayOf(equal.container, '2026-11-16'))
    const sameDay = equalChange.mock.calls[1]![0] as CalendarRangeValue
    expect(dayKey(sameDay.from)).toBe('2026-11-16')
    expect(dayKey(sameDay.to as Date)).toBe('2026-11-16')
    const same = dayOf(equal.container, '2026-11-16')
    expect(same.dataset.range).toBe('start')
    expect(same.dataset.rangeEnd).toBe('true')
    expect(same.dataset.selected).toBe('true')
    expect(cellOf(same).getAttribute('aria-selected')).toBe('true')
    // A single-day range paints no band.
    expect(bandOf(same)).toBeNull()
  })

  it('normalizes controlled values, ignores updates until rerender and clears for null', () => {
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

    rerender(<ControlledRange value={null} onValueChange={onValueChange} locale="en-US" weekStartsOn={1} />)
    expect(container.querySelectorAll('[data-selected="true"]')).toHaveLength(0)
  })

  it('keeps one tab stop: focused day, else the range start, else today, else the first of the month', () => {
    const { container } = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(tabStops(container)).toHaveLength(1)
    expect(tabStops(container)[0]!.dataset.day).toBe(dayKey(FROM))

    const next = dayOf(container, '2026-11-21')
    fireEvent.focus(next)
    expect(tabStops(container)).toEqual([next])

    const { container: pending } = render(
      <CalendarRange defaultValue={{ from: FROM }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(tabStops(pending)[0]!.dataset.day).toBe(dayKey(FROM))

    const { container: todayStop } = render(<CalendarRange locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(tabStops(todayStop)[0]!.dataset.day).toBe(dayKey(TODAY))
    fireEvent.click(todayStop.querySelector('[aria-label="Previous month"]') as HTMLElement)
    expect(tabStops(todayStop)[0]!.dataset.day).toBe('2026-10-1')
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
    expect(bandOf(disabled)).not.toBeNull()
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

  it('marks today independently of the range role', () => {
    const included = render(
      <CalendarRange
        defaultValue={{ from: TODAY, to: new Date(2026, 11, 22) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const today = dayOf(included.container, dayKey(TODAY))
    expect(today.dataset.today).toBe('true')
    expect(today.dataset.selected).toBe('true')
    expect(today.dataset.range).toBe('start')
    expect(today.getAttribute('aria-current')).toBe('date')

    const outside = render(
      <CalendarRange defaultValue={{ from: FROM, to: TO }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const unselectedToday = dayOf(outside.container, dayKey(TODAY))
    expect(unselectedToday.dataset.today).toBe('true')
    expect(unselectedToday.dataset.selected).toBeUndefined()
    expect(unselectedToday.dataset.range).toBeUndefined()
    expect(unselectedToday.getAttribute('aria-current')).toBe('date')
  })

  it('paints half endpoints and week-row caps, and no band for pending or single-day ranges', () => {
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
    expect(fridayStart).toHaveClass('left-1/2')
    expect(bandOf(dayOf(container, '2026-11-12'))).toHaveClass('inset-x-0')
    // The Sunday midweek cell closes the visible row segment; Monday opens the next one.
    const sunday = bandOf(dayOf(container, '2026-11-13'))!
    expect(sunday).toHaveClass('rounded-r-full')
    expect(sunday).not.toHaveClass('rounded-l-full')
    const monday = bandOf(dayOf(container, '2026-11-14'))!
    expect(monday).toHaveClass('rounded-l-full')
    expect(monday).not.toHaveClass('rounded-r-full')
    expect(bandOf(dayOf(container, '2026-11-15'))).toHaveClass('right-1/2')

    const pending = render(
      <CalendarRange defaultValue={{ from: new Date(2026, 11, 16) }} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    expect(bandOf(dayOf(pending.container, '2026-11-16'))).toBeNull()
    const single = render(
      <CalendarRange
        defaultValue={{ from: new Date(2026, 11, 16), to: new Date(2026, 11, 16) }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    expect(bandOf(dayOf(single.container, '2026-11-16'))).toBeNull()
  })

  it('moves focus without selecting and respects caller cancellation', () => {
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
    // Dec 1 is a Tuesday: one week up lands in November and updates the view.
    fireEvent.keyDown(dayOf(container, '2026-11-1'), { key: 'ArrowUp' })
    expect(container.querySelector('[data-slot="calendar-range-title"]')!.textContent).toBe('November 2026')
    expect(document.activeElement).toBe(dayOf(container, '2026-10-24'))
    expect(onValueChange).not.toHaveBeenCalled()

    const cancelled = render(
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
    const day = dayOf(cancelled.container, '2026-11-16')
    day.focus()
    fireEvent.keyDown(day, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(day)
    fireEvent.keyDown(day, { key: 'Home' })
    expect(document.activeElement).toBe(day)
    fireEvent.keyDown(day, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(dayOf(cancelled.container, '2026-11-23'))
  })

  it('selects on click without custom Enter or Space key handling', () => {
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

  it('names the group from the Field label and merges the field state', () => {
    const ref = createRef<HTMLDivElement>()
    const onBlur = vi.fn()
    const { getByRole } = render(
      <Field label="Stay dates" error="Required">
        <CalendarRange
          ref={ref}
          id="stay"
          defaultValue={{ from: FROM, to: TO }}
          onBlur={onBlur}
          locale="en-US"
          weekStartsOn={1}
          today={TODAY}
        />
      </Field>,
    )
    const group = getByRole('group', { name: 'Stay dates' })
    expect(ref.current).toBe(group)
    expect(group.id).toBe('stay')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('aria-describedby')).not.toBeNull()
    fireEvent.blur(group)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
  describe('highlight colors', () => {
    const RANGE = { from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) }
    const START = dayKey(new Date(2026, 11, 14))
    const MIDDLE = dayKey(new Date(2026, 11, 16))
    const END = dayKey(new Date(2026, 11, 18))

    function inlineOf(element: HTMLElement): { color: string; backgroundColor: string } {
      return { color: element.style.color, backgroundColor: element.style.backgroundColor }
    }

    it('keeps the default output style-free and applies rangeColor to filled indicators only', () => {
      const defaults = render(<CalendarRange defaultValue={RANGE} locale="en-US" weekStartsOn={1} today={TODAY} />)
      for (const key of [START, MIDDLE, END]) {
        expect(inlineOf(indicatorOf(dayOf(defaults.container, key)))).toEqual({ color: '', backgroundColor: '' })
      }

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

    it('paints middle and endpoint band spans with rangeBackground and keeps them style-free by default', () => {
      const defaults = render(<CalendarRange defaultValue={RANGE} locale="en-US" weekStartsOn={1} today={TODAY} />)
      for (const key of [START, MIDDLE, END]) {
        expect((bandOf(dayOf(defaults.container, key)) as HTMLElement).style.backgroundColor).toBe('')
      }

      const { container } = render(
        <CalendarRange
          defaultValue={RANGE}
          rangeBackground="rgb(4, 5, 6)"
          locale="en-US"
          weekStartsOn={1}
          today={TODAY}
        />,
      )
      // Endpoint half-band spans and middle full-band spans all take the custom background.
      for (const key of [START, MIDDLE, END]) {
        const band = bandOf(dayOf(container, key)) as HTMLElement
        expect(band, `band of ${key} should render`).not.toBeNull()
        expect(band.style.backgroundColor).toBe('rgb(4, 5, 6)')
      }

      const wrapped = render(
        <CalendarRange
          defaultValue={{ from: new Date(2026, 11, 19), to: new Date(2026, 11, 22) }}
          rangeBackground="rgb(4, 5, 6)"
          locale="en-US"
          weekStartsOn={1}
          today={TODAY}
        />,
      )
      for (const key of ['2026-11-20', '2026-11-21']) {
        expect((bandOf(dayOf(wrapped.container, key)) as HTMLElement).style.backgroundColor).toBe('rgb(4, 5, 6)')
      }
    })

    it('applies rangeForeground and preserves custom highlight colors across navigation', () => {
      const rangeColor = 'rgb(1, 2, 3)'
      const rangeBackground = 'rgb(4, 5, 6)'
      const rangeForeground = 'rgb(7, 8, 9)'
      const from = new Date(2026, 11, 30)
      const to = new Date(2027, 0, 2)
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

    it('applies day-type colors by range role and lets rangeForeground win on middle days', () => {
      const dayTypes = { weekend: { color: 'rgb(1, 2, 3)', background: 'rgb(4, 5, 6)' } }
      const { container } = render(
        <CalendarRange
          defaultValue={RANGE}
          dayType={(date) => (date.getDate() % 2 === 0 ? 'weekend' : undefined)}
          dayTypes={dayTypes}
          locale="en-US"
          weekStartsOn={1}
          today={TODAY}
        />,
      )
      // Even days inside the range: 14 (start), 16 (middle), 18 (end).
      const start = dayOf(container, START)
      expect(start).toHaveAttribute('data-day-type', 'weekend')
      expect(indicatorOf(start).style.color).toBe('')
      expect(indicatorOf(start).style.backgroundColor).toBe('')

      const middle = dayOf(container, MIDDLE)
      expect(indicatorOf(middle).style.color).toBe('rgb(1, 2, 3)')
      expect(indicatorOf(middle).style.backgroundColor).toBe('')
      expect(bandOf(middle)).not.toBeNull()

      const end = dayOf(container, END)
      expect(indicatorOf(end).style.color).toBe('')

      const outside = dayOf(container, '2026-11-21')
      expect(outside).not.toHaveAttribute('data-day-type')
      expect(indicatorOf(outside).style.color).toBe('')
      const typed = dayOf(container, '2026-11-24')
      expect(typed).toHaveAttribute('data-day-type', 'weekend')
      expect(indicatorOf(typed).style.color).toBe('rgb(1, 2, 3)')
      expect(indicatorOf(typed).style.backgroundColor).toBe('rgb(4, 5, 6)')

      const foreground = render(
        <CalendarRange
          defaultValue={RANGE}
          rangeForeground="rgb(7, 8, 9)"
          dayType={() => 'weekend'}
          dayTypes={{ weekend: { color: 'rgb(0, 0, 1)' } }}
          locale="en-US"
          weekStartsOn={1}
          today={TODAY}
        />,
      )
      expect(indicatorOf(dayOf(foreground.container, MIDDLE)).style.color).toBe('rgb(7, 8, 9)')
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
      const startDot = pinDotOf(dayOf(withFallback.container, START))
      expect(startDot.style.backgroundColor).toBe('rgb(7, 8, 9)')
      expect(startDot).not.toHaveClass('bg-primary-foreground')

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
      expect(pinDotOf(dayOf(custom.container, START)).style.backgroundColor).toBe('rgb(1, 1, 2)')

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
      expect(pinDotOf(dayOf(contrast.container, START))).toHaveClass('bg-primary-foreground')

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
      const outsideDot = pinDotOf(dayOf(outside.container, dayKey(new Date(2026, 11, 22))))
      expect(outsideDot.style.backgroundColor).toBe('')
      expect(outsideDot).not.toHaveClass('bg-primary-foreground')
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

  describe('live today', () => {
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
  })
})
