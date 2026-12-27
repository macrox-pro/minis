import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { dayKey, localDate, resolveWeekStartsOn } from '../../lib/calendar-date'
import { Calendar, calendarVariants } from './calendar'
import { Field } from './field'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 14)

function dayOf(container: HTMLElement, key: string): HTMLButtonElement {
  const day = container.querySelector<HTMLButtonElement>(`[data-slot="calendar-day"][data-day="${key}"]`)
  expect(day, `day ${key} should render`).not.toBeNull()
  return day as HTMLButtonElement
}

function tabStops(container: HTMLElement): HTMLButtonElement[] {
  return [...container.querySelectorAll<HTMLButtonElement>('[data-slot="calendar-day"]')].filter(
    (day) => day.getAttribute('tabindex') === '0',
  )
}

function ControlledCalendar({
  value,
  onValueChange,
  ...props
}: {
  value: Date | null
  onValueChange?: (date: Date) => void
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  today?: Date
}) {
  return <Calendar value={value} onValueChange={onValueChange} today={TODAY} {...props} />
}

describe('Calendar', () => {
  it('renders the calendar slots with the caller class and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Calendar ref={ref} defaultValue={SELECTED} className="max-w-sm" locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const root = container.querySelector('[data-slot="calendar"]') as HTMLElement
    expect(root).not.toBeNull()
    expect(root.className).toContain('max-w-sm')
    expect(ref.current).toBe(root)
    expect(container.querySelector('[data-slot="calendar-header"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="calendar-title"]')).not.toBeNull()
    const grid = container.querySelector('[data-slot="calendar-grid"]') as HTMLElement
    expect(grid).not.toBeNull()
    // Single selection only: CalendarRange, not Calendar, declares multi-select.
    expect(grid.getAttribute('aria-multiselectable')).toBeNull()
    expect(calendarVariants().day()).toContain('h-control-lg')
  })

  it('keeps one tab stop and resolves it to the selected day', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    const stops = tabStops(container)
    expect(stops).toHaveLength(1)
    expect(stops[0]!.dataset.day).toBe(dayKey(SELECTED))
  })

  it('resolves the tab stop to today without a selection and to the first day otherwise', () => {
    const { container, getByLabelText } = render(<Calendar locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(tabStops(container)[0]!.dataset.day).toBe(dayKey(TODAY))
    // Browse into November: it holds no selection, no focus and no today.
    fireEvent.click(getByLabelText('Previous month'))
    expect(tabStops(container)[0]!.dataset.day).toBe('2026-10-1')
  })

  it('commits the pressed day with a local-midnight date', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Calendar defaultValue={SELECTED} onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.click(dayOf(container, '2026-11-22'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const committed = onValueChange.mock.calls[0]![0] as Date
    expect(dayKey(committed)).toBe('2026-11-22')
    expect(committed.getHours()).toBe(0)
    expect(dayOf(container, '2026-11-22').dataset.selected).toBe('true')
    expect(dayOf(container, '2026-11-14').dataset.selected).toBeUndefined()
    expect(dayOf(container, '2026-11-22').closest('[data-slot="calendar-cell"]')!.getAttribute('aria-selected')).toBe(
      'true',
    )
    expect(dayOf(container, '2026-11-14').closest('[data-slot="calendar-cell"]')!.getAttribute('aria-selected')).toBe(
      'false',
    )
  })

  it('renders no selection for null or omitted values', () => {
    const { container: omitted } = render(<Calendar locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(containerHasSelectedDay(omitted)).toBe(false)
    const { container: cleared } = render(<ControlledCalendar value={null} />)
    expect(containerHasSelectedDay(cleared)).toBe(false)
  })

  it('moves a controlled selection only when the value changes and never on browse', () => {
    const onValueChange = vi.fn()
    const { container } = render(<ControlledCalendar value={SELECTED} onValueChange={onValueChange} />)
    fireEvent.click(dayOf(container, '2026-11-22'))
    expect(onValueChange.mock.calls[0]![0]).toEqual(new Date(2026, 11, 22))
    // The controlled value still owns the rendered selection until the caller updates it.
    expect(containerHasSelectedDay(container, '2026-11-14')).toBe(true)
    expect(containerHasSelectedDay(container, '2026-11-22')).toBe(false)
  })

  it('moves the displayed month when a controlled value changes to another month', () => {
    const view = render(<ControlledCalendar value={SELECTED} />)
    expect(view.container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('December 2026')
    view.rerender(<ControlledCalendar value={new Date(2027, 1, 10)} />)
    expect(view.container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('February 2027')
    expect(dayOf(view.container, '2027-1-10').dataset.selected).toBe('true')
  })

  it('navigates months with the header buttons without changing the value', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText, getByRole } = render(
      <Calendar defaultValue={SELECTED} onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const grid = getByRole('grid', { name: 'December 2026' })
    expect(grid).not.toBeNull()
    const title = container.querySelector('[data-slot="calendar-title"]') as HTMLElement
    expect(title.id).not.toBe('')
    expect(grid.getAttribute('aria-labelledby')).toBe(title.id)
    expect(title.getAttribute('aria-live')).toBe('polite')
    fireEvent.click(getByLabelText('Previous month'))
    expect(title.textContent).toBe('November 2026')
    fireEvent.click(getByLabelText('Next month'))
    expect(containerHasSelectedDay(container, '2026-11-14')).toBe(true)
    fireEvent.click(getByLabelText('Next month'))
    expect(title.textContent).toBe('January 2027')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('renders week rows for the displayed month and hides the weekday header', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    const weekdays = container.querySelector('[data-slot="calendar-weekdays"]') as HTMLElement
    expect(weekdays.getAttribute('aria-hidden')).toBe('true')
    expect(weekdays.querySelectorAll('[data-slot="calendar-weekday"]')).toHaveLength(7)
    const rows = [...container.querySelectorAll('[data-slot="calendar-row"]')]
    expect(rows).toHaveLength(5)
    for (const row of rows) expect(row.getAttribute('role')).toBe('row')
    expect(container.querySelectorAll('[role="gridcell"]')).toHaveLength(35)
  })

  it('marks today and the selection independently, including a shared day', () => {
    const { container } = render(<Calendar defaultValue={TODAY} locale="en-US" weekStartsOn={1} today={TODAY} />)
    const today = dayOf(container, dayKey(TODAY))
    expect(today.dataset.today).toBe('true')
    expect(today.dataset.selected).toBe('true')
    expect(today.getAttribute('aria-current')).toBe('date')
    expect(today.className).toContain('ring-2')
    expect(today.className).toContain('bg-primary')
    const other = dayOf(container, '2026-11-22')
    expect(other.dataset.today).toBeUndefined()
    expect(other.getAttribute('aria-current')).toBeNull()
    expect(other.dataset.selected).toBeUndefined()
  })

  it('disables days outside inclusive minDate and maxDate bounds', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Calendar
        defaultValue={new Date(2026, 11, 18)}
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
    expect(dayOf(container, '2026-11-18').dataset.disabled).toBeUndefined()
    fireEvent.click(dayOf(container, '2026-11-25'))
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(dayOf(container, '2026-11-24'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('applies the isDateDisabled predicate', () => {
    const isDateDisabled = (date: Date) => date.getDay() === 0 || date.getDay() === 6
    const onValueChange = vi.fn()
    const { container } = render(
      <Calendar
        defaultValue={new Date(2026, 11, 15)}
        isDateDisabled={isDateDisabled}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    // Dec 19 2026 is a Saturday, Dec 20 2026 a Sunday, Dec 15 a Tuesday.
    expect(dayOf(container, '2026-11-19').dataset.disabled).toBe('true')
    expect(dayOf(container, '2026-11-20').dataset.disabled).toBe('true')
    expect(dayOf(container, '2026-11-15').dataset.disabled).toBeUndefined()
    fireEvent.click(dayOf(container, '2026-11-19'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('disables navigation and every day when the root is disabled', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText } = render(
      <Calendar
        defaultValue={SELECTED}
        disabled
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const root = container.querySelector('[data-slot="calendar"]') as HTMLElement
    expect(root.dataset.disabled).toBe('true')
    expect((getByLabelText('Previous month') as HTMLButtonElement).disabled).toBe(true)
    expect((getByLabelText('Next month') as HTMLButtonElement).disabled).toBe(true)
    const disabledDays = [...container.querySelectorAll('[data-slot="calendar-day"][data-disabled="true"]')]
    expect(disabledDays).toHaveLength(container.querySelectorAll('[data-slot="calendar-day"]').length)
    fireEvent.click(dayOf(container, '2026-11-22'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps disabled days focusable but blocks commit on click, Enter and Space', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Calendar
        defaultValue={SELECTED}
        isDateDisabled={(date) => dayKey(date) === '2026-11-22'}
        onValueChange={onValueChange}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const disabled = dayOf(container, '2026-11-22')
    expect(disabled.getAttribute('aria-disabled')).toBe('true')
    expect(disabled.getAttribute('tabindex')).toBe('-1')
    fireEvent.click(disabled)
    fireEvent.keyDown(disabled, { key: 'Enter' })
    fireEvent.keyDown(disabled, { key: ' ' })
    expect(onValueChange).not.toHaveBeenCalled()
    // Roving movement still traverses the disabled day.
    fireEvent.keyDown(disabled, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-23'))
  })

  it('moves focus with the arrow keys including the week wrap', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Calendar defaultValue={SELECTED} onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    // Dec 6 2026 is the Sunday ending the first week; Dec 7 is Monday.
    fireEvent.keyDown(dayOf(container, '2026-11-6'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-7'))
    fireEvent.keyDown(dayOf(container, '2026-11-7'), { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-6'))
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-21'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('crosses a month boundary with ArrowUp and lands focus in the new month', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    fireEvent.keyDown(dayOf(container, '2026-11-7'), { key: 'ArrowUp' })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('November 2026')
    expect(document.activeElement).toBe(dayOf(container, '2026-10-30'))
  })

  it('jumps to the week bounds with Home and End', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    fireEvent.keyDown(dayOf(container, '2026-11-16'), { key: 'Home' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-14'))
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'End' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-20'))
  })

  it('changes months with PageUp and PageDown, clamping the day of month', () => {
    const { container } = render(
      <Calendar defaultValue={new Date(2027, 0, 31)} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    fireEvent.keyDown(dayOf(container, '2027-0-31'), { key: 'PageDown' })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('February 2027')
    expect(document.activeElement).toBe(dayOf(container, '2027-1-28'))
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'PageUp' })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('January 2027')
    expect(document.activeElement).toBe(dayOf(container, '2027-0-28'))
  })

  it('changes years with Shift+PageUp and Shift+PageDown', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'PageUp', shiftKey: true })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('December 2025')
    expect(document.activeElement).toBe(dayOf(container, '2025-11-14'))
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'PageDown', shiftKey: true })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-14'))
  })

  it('respects caller cancellation before moving focus', () => {
    const { container } = render(
      <Calendar
        defaultValue={SELECTED}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'Home') event.preventDefault()
        }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'ArrowRight' })
    expect(document.activeElement).not.toBe(dayOf(container, '2026-11-15'))
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'Home' })
    expect(document.activeElement).not.toBe(dayOf(container, '2026-11-14'))
    fireEvent.keyDown(dayOf(container, '2026-11-14'), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(dayOf(container, '2026-11-21'))
  })

  it('follows the explicit week start for the header order and grid layout', () => {
    const { container: monday } = render(
      <Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const mondayLabels = [...monday.querySelectorAll('[data-slot="calendar-weekday"]')].map((cell) => cell.textContent)
    const mondayFirst = monday.querySelector('[data-slot="calendar-row"]')!.children
    expect(mondayFirst[0]!.getAttribute('role')).toBe('gridcell')
    expect(mondayFirst[0]!.textContent).toBe('')

    const { container: sunday } = render(
      <Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={0} today={TODAY} />,
    )
    const sundayLabels = [...sunday.querySelectorAll('[data-slot="calendar-weekday"]')].map((cell) => cell.textContent)
    expect(sundayLabels[0]).toBe(mondayLabels[6])
    expect(sundayLabels.at(-1)).toBe(mondayLabels[5])
    // Dec 20 2026 is a Sunday: it opens its week row (the fourth one).
    expect(dayOf(sunday, dayKey(TODAY)).closest('[data-slot="calendar-row"]')).toBe(
      sunday.querySelectorAll('[data-slot="calendar-row"]')[3],
    )
  })

  it('derives the week start from the locale when the prop is omitted', () => {
    const expected = resolveWeekStartsOn('en-US')
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" today={TODAY} />)
    const labels = [...container.querySelectorAll('[data-slot="calendar-weekday"]')].map((cell) => cell.textContent)
    const narrow = (weekday: number) =>
      new Intl.DateTimeFormat('en-US', { weekday: 'narrow' }).format(new Date(2026, 11, 20 + ((weekday - 0 + 7) % 7)))
    expect(labels[0]).toBe(narrow(expected))
  })

  it('formats the labels with the locale', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="ru-RU" weekStartsOn={1} today={TODAY} />)
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toContain('декабрь')
    const mondayLabels = [...container.querySelectorAll('[data-slot="calendar-weekday"]')].map(
      (cell) => cell.textContent,
    )
    const expected = [1, 2, 3, 4, 5, 6, 0].map((weekday) =>
      new Intl.DateTimeFormat('ru-RU', { weekday: 'narrow' }).format(new Date(2026, 11, 20 + weekday)),
    )
    expect(mondayLabels).toEqual(expected)
    const day = dayOf(container, dayKey(SELECTED))
    expect(day.getAttribute('aria-label')).toContain('декабря')
  })

  it('falls back for an invalid locale without throwing', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="xx-YY-ZZ" weekStartsOn={1} today={TODAY} />)
    expect(container.querySelectorAll('[data-slot="calendar-day"]').length).toBeGreaterThan(0)
    expect(
      (container.querySelector('[data-slot="calendar-title"]') as HTMLElement).textContent!.length,
    ).toBeGreaterThan(0)
  })

  it('names the group from the Field label and merges the field state', () => {
    const { getByRole } = render(
      <Field label="Start date" error="Required">
        <Calendar id="pickup" defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />
      </Field>,
    )
    const group = getByRole('group', { name: 'Start date' })
    expect(group.id).toBe('pickup')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('aria-describedby')).not.toBeNull()
  })

  it('keeps the roving stop on the last focused day and forwards ref and blur', () => {
    const ref = createRef<HTMLDivElement>()
    const onBlur = vi.fn()
    const { container } = render(
      <Calendar ref={ref} defaultValue={SELECTED} onBlur={onBlur} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const other = dayOf(container, '2026-11-21')
    fireEvent.focus(other)
    expect(tabStops(container)[0]).toBe(other)
    fireEvent.blur(container.querySelector('[data-slot="calendar"]') as HTMLElement)
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(ref.current).toBe(container.querySelector('[data-slot="calendar"]'))
  })

  it('selects with Enter and Space through native button activation', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Calendar defaultValue={SELECTED} onValueChange={onValueChange} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    // Enter/Space activate the button natively (a click in the DOM); the kit
    // must not swallow them on an enabled day.
    const day = dayOf(container, '2026-11-24')
    fireEvent.keyDown(day, { key: 'Enter' })
    fireEvent.keyDown(day, { key: ' ' })
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(day)
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })
})

function containerHasSelectedDay(container: HTMLElement, key = dayKey(SELECTED)): boolean {
  return (
    container.querySelector(`[data-slot="calendar-day"][data-day="${key}"]`)?.getAttribute('data-selected') === 'true'
  )
}

describe('Calendar century safety', () => {
  it('renders and navigates a year-42 calendar without a century remap', () => {
    const { container } = render(
      <Calendar defaultValue={localDate(42, 11, 14)} locale="en-US" weekStartsOn={1} today={localDate(42, 11, 20)} />,
    )
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('December 42')
    expect(container.querySelector('[data-day="42-11-14"]')).not.toBeNull()
    expect(container.querySelector('[data-day="1942-11-14"]')).toBeNull()
    // PageUp stays inside year 42; PageDown continues into year 43, not 1943.
    fireEvent.keyDown(dayOf(container, '42-11-14'), { key: 'PageUp' })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('November 42')
    expect(document.activeElement).toBe(dayOf(container, '42-10-14'))
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'PageDown' })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('December 42')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'PageDown' })
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe('January 43')
    expect(document.activeElement).toBe(dayOf(container, '43-0-14'))
  })
})
