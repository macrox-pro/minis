import { act, fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { dayKey, isSameDay, localDate, resolveWeekStartsOn } from '../../lib/calendar-date'
import { Calendar, calendarVariants } from './calendar'
import { Field } from './field'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 14)

function dayOf(container: HTMLElement, key: string): HTMLButtonElement {
  const day = container.querySelector<HTMLButtonElement>(`[data-slot="calendar-day"][data-day="${key}"]`)
  expect(day, `day ${key} should render`).not.toBeNull()
  return day as HTMLButtonElement
}

function cellOf(day: HTMLButtonElement): HTMLElement {
  return day.closest('[data-slot="calendar-cell"]') as HTMLElement
}

function indicatorOf(day: HTMLButtonElement, prefix: string): HTMLElement {
  const indicator = day.querySelector<HTMLElement>(`[data-slot="${prefix}-day-indicator"]`)
  expect(indicator, `indicator of ${day.dataset.day} should render`).not.toBeNull()
  return indicator as HTMLElement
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
    // The public recipe keeps its header and title slots with the original
    // class strings, and the rendered header consumes them.
    expect(calendarVariants().header()).toContain('justify-between')
    expect(calendarVariants().header()).toContain('gap-space-2')
    expect(calendarVariants().title()).toContain('text-size-subheadline-2')
    expect(calendarVariants().title()).toContain('leading-subheadline-2')
    expect(calendarVariants().title()).toContain('font-weight-2')
    expect(calendarVariants().title()).toContain('text-foreground')
    const header = container.querySelector('[data-slot="calendar-header"]') as HTMLElement
    expect(header).not.toBeNull()
    expect(header.className).toContain('justify-between')
    expect(container.querySelector('[data-slot="calendar-title"]')).not.toBeNull()
    expect((container.querySelector('[data-slot="calendar-title"]') as HTMLElement).className).toContain(
      'text-size-subheadline-2',
    )
    const grid = container.querySelector('[data-slot="calendar-grid"]') as HTMLElement
    expect(grid).not.toBeNull()
    // Single selection only: CalendarRange, not Calendar, declares multi-select.
    expect(grid.getAttribute('aria-multiselectable')).toBeNull()
    // The day button is a full-cell hit target inside an h-control-lg cell.
    expect(calendarVariants().cell()).toContain('h-control-lg')
    expect(calendarVariants().day()).toContain('absolute inset-0')
    expect(calendarVariants().day()).toContain('p-0.5')
  })

  it('keeps borders off the day visuals and paints one circular indicator', () => {
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    const day = dayOf(container, dayKey(SELECTED))
    const cell = cellOf(day)
    const indicator = indicatorOf(day, 'calendar')
    for (const element of [day, cell, indicator]) {
      expect(element.className.split(/\s+/).some((cls) => cls.includes('border'))).toBe(false)
    }
    expect(day.className).toContain('group')
    expect(day.className).toContain('focus-visible:outline-none')
    expect(indicator.className).toContain('aspect-square')
    expect(indicator.className).toContain('max-w-control-md')
    expect(indicator.className).toContain('rounded-full')
    expect(indicator.textContent).toBe('14')
    // Typography comes from the shared Text role inside the indicator.
    expect(indicator.querySelector('[data-slot="text"]')).not.toBeNull()
    // Weekday labels come from the shared Caption role.
    expect(container.querySelector('[data-slot="calendar-weekday"] [data-slot="caption"]')).not.toBeNull()
  })

  it('applies the internal spacing rhythm without root padding', () => {
    expect(calendarVariants().base()).toContain('gap-space-3')
    expect(
      calendarVariants()
        .base()
        .split(/\s+/)
        .some((cls) => cls.startsWith('p-')),
    ).toBe(false)
    expect(calendarVariants().grid()).toContain('gap-y-space-1')
    expect(calendarVariants().weekday()).toContain('h-control-md')
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(container.querySelector('[data-slot="calendar"]')!.className).toContain('gap-space-3')
    expect(container.querySelector('[data-slot="calendar-grid"]')!.className).toContain('gap-y-space-1')
    expect(container.querySelector('[data-slot="calendar-weekday"]')!.className).toContain('h-control-md')
    expect(container.querySelector('[data-slot="calendar-cell"]')!.className).toContain('relative')
  })

  it('paints hover on the indicator and contains the focus ring without an offset', () => {
    expect(calendarVariants({ selected: false }).indicator()).toContain('group-hover:bg-secondary')
    expect(calendarVariants({ selected: true }).indicator()).toContain('bg-primary')
    expect(calendarVariants({ selected: true }).indicator().split(/\s+/)).not.toContain('group-hover:bg-secondary')
    expect(calendarVariants({ disabled: true }).indicator()).toContain('opacity-disabled')
    expect(calendarVariants({ disabled: true }).indicator()).toContain('group-hover:bg-transparent')
    expect(calendarVariants().indicator()).toContain('group-focus-visible:ring-2')
    expect(
      calendarVariants()
        .indicator()
        .split(/\s+/)
        .some((cls) => cls.includes('ring-offset')),
    ).toBe(false)
    const { container } = render(<Calendar defaultValue={SELECTED} locale="en-US" weekStartsOn={1} today={TODAY} />)
    const day = dayOf(container, dayKey(SELECTED))
    expect(indicatorOf(day, 'calendar').className).toContain('bg-primary')
    expect(day.className.split(/\s+/).some((cls) => cls.includes('ring'))).toBe(false)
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
    const todayIndicator = indicatorOf(today, 'calendar')
    expect(todayIndicator.className).toContain('ring-2')
    expect(todayIndicator.className).toContain('bg-primary')
    const other = dayOf(container, '2026-11-22')
    expect(other.dataset.today).toBeUndefined()
    expect(other.getAttribute('aria-current')).toBeNull()
    expect(other.dataset.selected).toBeUndefined()
    // A today day that is not selected carries only the contained ring.
    const { container: onlyToday } = render(<Calendar locale="en-US" weekStartsOn={1} today={TODAY} />)
    expect(indicatorOf(dayOf(onlyToday, dayKey(TODAY)), 'calendar').className).toContain('ring-2')
    expect(indicatorOf(dayOf(onlyToday, dayKey(TODAY)), 'calendar').className).not.toContain('bg-primary')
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

describe('Calendar pins', () => {
  const PIN_DAY = new Date(2026, 11, 8)
  const OTHER_PIN = new Date(2026, 11, 9)

  function dotOf(day: HTMLButtonElement): HTMLElement {
    const pin = day.querySelector<HTMLElement>('[data-slot="calendar-pin"]')
    expect(pin, `pin span of ${day.dataset.day} should render`).not.toBeNull()
    // The dot lives inside the round indicator, absolutely positioned.
    expect(pin!.className).toContain('absolute')
    const badge = pin!.querySelector<HTMLElement>('[data-slot="badge"]')
    expect(badge, 'pin dot should render').not.toBeNull()
    return badge as HTMLElement
  }

  it('renders the dot inside the indicator with typed colors and last-wins resolution', () => {
    const { container } = render(
      <Calendar
        defaultValue={SELECTED}
        pins={[PIN_DAY, { date: OTHER_PIN, type: 'holiday' }, { date: OTHER_PIN, type: 'birthday' }]}
        pinTypes={{ holiday: { color: 'rgb(0, 0, 1)' }, birthday: { color: 'rgb(1, 2, 3)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const pinned = dayOf(container, dayKey(PIN_DAY))
    const other = dayOf(container, dayKey(OTHER_PIN))
    expect(pinned).toHaveAttribute('data-pinned', 'true')
    expect(other).toHaveAttribute('data-pinned', 'true')
    // Untyped days carry no pin mark.
    expect(dayOf(container, dayKey(SELECTED))).not.toHaveAttribute('data-pinned')
    // The pinned indicator keeps its text content and geometry classes, so the
    // dot never shifts the day number.
    const indicator = indicatorOf(pinned, 'calendar')
    expect(indicator.textContent).toBe('8')
    expect(indicator.className).toContain('aspect-square')
    expect(indicator.className).toContain('rounded-full')
    // A bare pin falls back to the kit color: no inline style, no contrast.
    const defaultDot = dotOf(pinned)
    expect(defaultDot.style.backgroundColor).toBe('')
    expect(defaultDot.className).not.toContain('bg-primary-foreground')
    // The last entry for the day wins: `birthday` colors the dot.
    expect(dotOf(other).style.backgroundColor).toBe('rgb(1, 2, 3)')
  })

  it('turns the default dot contrast on the selected indicator and keeps custom colors', () => {
    const selected = render(
      <Calendar defaultValue={SELECTED} pins={[SELECTED]} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const selectedDot = dotOf(dayOf(selected.container, dayKey(SELECTED)))
    expect(selectedDot.className).toContain('bg-primary-foreground')

    const custom = render(
      <Calendar
        defaultValue={SELECTED}
        pins={[{ date: SELECTED, type: 'event' }]}
        pinTypes={{ event: { color: 'rgb(7, 8, 9)' } }}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const customDot = dotOf(dayOf(custom.container, dayKey(SELECTED)))
    expect(customDot.style.backgroundColor).toBe('rgb(7, 8, 9)')
    expect(customDot.className).not.toContain('bg-primary-foreground')

    // An unselected untyped pin keeps the kit color without the contrast swap.
    const plain = render(
      <Calendar defaultValue={SELECTED} pins={[PIN_DAY]} locale="en-US" weekStartsOn={1} today={TODAY} />,
    )
    const plainDot = dotOf(dayOf(plain.container, dayKey(PIN_DAY)))
    expect(plainDot.className).not.toContain('bg-primary-foreground')
  })
})

describe('Calendar day types', () => {
  const DAY_TYPES = {
    weekend: { color: 'rgb(1, 2, 3)', background: 'rgb(4, 5, 6)' },
  }

  /** The first date of December 2026 falling on the given weekday. */
  function dayOn(weekday: number): Date {
    const date = new Date(2026, 11, 1)
    while (date.getDay() !== weekday) date.setDate(date.getDate() + 1)
    return date
  }

  it('colors the day number and the indicator background on unselected days', () => {
    const saturday = dayOn(6)
    const { container } = render(
      <Calendar
        defaultValue={SELECTED}
        dayType={(date) => (date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined)}
        dayTypes={DAY_TYPES}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const day = dayOf(container, dayKey(saturday))
    expect(day).toHaveAttribute('data-day-type', 'weekend')
    const indicator = indicatorOf(day, 'calendar')
    expect(indicator.style.color).toBe('rgb(1, 2, 3)')
    expect(indicator.style.backgroundColor).toBe('rgb(4, 5, 6)')
  })

  it('ignores day types on the selected day but keeps the primary fill and type mark', () => {
    // 2026-12-14 is a Monday; the type applies through the callback either way.
    const { container } = render(
      <Calendar
        defaultValue={SELECTED}
        dayType={(date) => (isSameDay(date, SELECTED) ? 'weekend' : undefined)}
        dayTypes={DAY_TYPES}
        locale="en-US"
        weekStartsOn={1}
        today={TODAY}
      />,
    )
    const day = dayOf(container, dayKey(SELECTED))
    expect(day).toHaveAttribute('data-day-type', 'weekend')
    const indicator = indicatorOf(day, 'calendar')
    expect(indicator.style.color).toBe('')
    expect(indicator.style.backgroundColor).toBe('')
    // The primary fill and contrast text stay from the recipe.
    expect(indicator.className).toContain('bg-primary')
    expect(indicator.className).toContain('text-primary-foreground')
  })

  it('keeps typed colors under disabled opacity and the today ring independent', () => {
    const saturday = dayOn(6)
    const { container } = render(
      <Calendar
        dayType={(date) => (date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined)}
        dayTypes={DAY_TYPES}
        isDateDisabled={(date) => isSameDay(date, saturday)}
        today={saturday}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    const day = dayOf(container, dayKey(saturday))
    expect(day).toHaveAttribute('aria-disabled', 'true')
    const indicator = indicatorOf(day, 'calendar')
    // Disabled keeps the colors and dims through the recipe opacity.
    expect(indicator.style.color).toBe('rgb(1, 2, 3)')
    expect(indicator.style.backgroundColor).toBe('rgb(4, 5, 6)')
    expect(indicator.className).toContain('opacity-disabled')
    // The today ring is independent of day types.
    expect(indicator.className).toContain('ring-2')
    expect(indicator.className).toContain('ring-ring')
  })

  it('calls dayType once per visible day', () => {
    const dayType = vi.fn(() => undefined)
    render(<Calendar dayType={dayType} locale="en-US" weekStartsOn={1} today={TODAY} />)
    // December 2026 spans five week rows: 31 visible days.
    expect(dayType).toHaveBeenCalledTimes(31)
  })
})

describe('Calendar live today', () => {
  it('marks the real current day when today is omitted and starts on its month', () => {
    const now = new Date()
    const { container } = render(<Calendar locale="en-US" weekStartsOn={1} />)
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe(
      new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now),
    )
    const today = container.querySelector(`[data-slot="calendar-day"][data-day="${dayKey(now)}"]`)
    expect(today).not.toBeNull()
    expect(today!.getAttribute('data-today')).toBe('true')
    expect(today!.getAttribute('aria-current')).toBe('date')
  })

  it('moves the today ring across local midnight without a fixed prop', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date(2026, 5, 15, 23, 59, 30))
      const { container } = render(<Calendar locale="en-US" weekStartsOn={1} />)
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

  it('renders the documented fallback month and no today marker on the server snapshot', () => {
    const html = renderToString(<Calendar locale="en-US" weekStartsOn={1} />)
    expect(html).toContain('January 2000')
    expect(html).not.toContain('data-today="true"')
    expect(html).not.toContain('aria-current="date"')
  })

  it('hydrates the fallback view into the live today month without a mismatch', async () => {
    const errorSpy = vi.spyOn(console, 'error')
    const html = renderToString(<Calendar locale="en-US" weekStartsOn={1} />)
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    await act(async () => {
      hydrateRoot(container, <Calendar locale="en-US" weekStartsOn={1} />)
      await Promise.resolve()
    })
    const now = new Date()
    expect(container.querySelector('[data-slot="calendar-title"]')!.textContent).toBe(
      new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now),
    )
    expect(container.querySelector(`[data-day="${dayKey(now)}"]`)!.getAttribute('data-today')).toBe('true')
    const mismatches = errorSpy.mock.calls.filter((call) => String(call[0]).includes('Hydration'))
    expect(mismatches).toEqual([])
    errorSpy.mockRestore()
    container.remove()
  })
})
