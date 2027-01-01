import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { dayKey } from '../../lib/calendar-date'
import { renderWithHostBack } from '../../testing/host-back'
import { stubMatchMedia } from '../../testing/media'
import { DateInput } from './date-input'
import { Field } from './field'
import { Form } from './form'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 20)

function inputOf(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('[data-slot="date-input"]')
  expect(input, 'date-input should render').not.toBeNull()
  return input as HTMLInputElement
}

function pickerOf(container: HTMLElement): HTMLButtonElement {
  const picker = container.querySelector<HTMLButtonElement>('[data-slot="date-input-picker"]')
  expect(picker, 'date-input picker button should render').not.toBeNull()
  return picker as HTMLButtonElement
}

function dayIn(overlay: HTMLElement, key: string): HTMLButtonElement {
  const day = overlay.querySelector<HTMLButtonElement>(`[data-slot="calendar-day"][data-day="${key}"]`)
  expect(day, `day ${key} should render`).not.toBeNull()
  return day as HTMLButtonElement
}

function typeText(input: HTMLInputElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

async function openPicker(container: HTMLElement, slot: 'sheet' | 'popover'): Promise<HTMLElement> {
  fireEvent.click(pickerOf(container))
  const dialog = await screen.findByRole('dialog')
  await act(async () => {})
  expect(dialog).toHaveAttribute('data-slot', slot)
  return dialog
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DateInput', () => {
  it('forwards ref, native attributes and focus handlers to the native input', () => {
    const ref = createRef<HTMLInputElement>()
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    const { container } = render(
      <DateInput
        ref={ref}
        id="birthday"
        name="birthday"
        aria-label="Birthday"
        locale="en-US"
        onFocus={onFocus}
        onBlur={onBlur}
      />,
    )
    const input = inputOf(container)
    expect(input.tagName).toBe('INPUT')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('id', 'birthday')
    expect(input).toHaveAttribute('name', 'birthday')
    expect(input).toHaveAttribute('aria-label', 'Birthday')
    expect(input).toHaveAttribute('placeholder', 'MM/DD/YYYY')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    expect(ref.current).toBe(input)
    expect(container.querySelector('[data-slot="input-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="date-input-picker"]')).toBeNull()
    fireEvent.focus(input)
    fireEvent.blur(input)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('derives the placeholder and commit order from the locale', () => {
    const { container: ru } = render(<DateInput locale="ru-RU" aria-label="Date" />)
    expect(inputOf(ru)).toHaveAttribute('placeholder', 'DD.MM.YYYY')
    const onRu = vi.fn()
    const ruControlled = render(<DateInput locale="ru-RU" onValueChange={onRu} aria-label="Date" />)
    typeText(inputOf(ruControlled.container), '31122026')
    expect(inputOf(ruControlled.container)).toHaveValue('31.12.2026')
    const committed = onRu.mock.calls[0]![0] as Date
    expect(committed.getFullYear()).toBe(2026)
    expect(committed.getMonth()).toBe(11)
    expect(committed.getDate()).toBe(31)
    expect(committed.getHours()).toBe(0)

    const onUs = vi.fn()
    const us = render(<DateInput locale="en-US" onValueChange={onUs} aria-label="Date" />)
    typeText(inputOf(us.container), '12312026')
    expect(inputOf(us.container)).toHaveValue('12/31/2026')
    expect(dayKey(onUs.mock.calls[0]![0] as Date)).toBe('2026-11-31')
  })

  it('masks digits only, strips pasted separators and drops extra digits', () => {
    const onValueChange = vi.fn()
    const { container } = render(<DateInput locale="en-US" onValueChange={onValueChange} aria-label="Date" />)
    const input = inputOf(container)
    typeText(input, '12/31/2026 extra letters')
    expect(input).toHaveValue('12/31/2026')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    typeText(input, '1231202699')
    expect(input).toHaveValue('12/31/2026')
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('keeps partial text without committing and keeps it on blur', () => {
    const onValueChange = vi.fn()
    const onBlur = vi.fn()
    const { container } = render(
      <DateInput locale="en-US" onValueChange={onValueChange} onBlur={onBlur} aria-label="Date" />,
    )
    const input = inputOf(container)
    typeText(input, '12')
    expect(input).toHaveValue('12')
    fireEvent.blur(input)
    expect(input).toHaveValue('12')
    expect(input).not.toHaveAttribute('data-invalid')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledTimes(1)
    typeText(input, '12/3')
    expect(input).toHaveValue('12/3')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('commits controlled values only when the caller updates them', () => {
    const onValueChange = vi.fn()
    const controlled = render(
      <DateInput locale="en-US" value={SELECTED} onValueChange={onValueChange} aria-label="Date" />,
    )
    expect(inputOf(controlled.container)).toHaveValue('12/20/2026')
    typeText(inputOf(controlled.container), '12212026')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dayKey(onValueChange.mock.calls[0]![0] as Date)).toBe('2026-11-21')
    // The controlled value still owns the field until the parent updates it.
    expect(inputOf(controlled.container)).toHaveValue('12/20/2026')
    controlled.rerender(
      <DateInput locale="en-US" value={new Date(2026, 11, 21)} onValueChange={onValueChange} aria-label="Date" />,
    )
    expect(inputOf(controlled.container)).toHaveValue('12/21/2026')
    controlled.rerender(<DateInput locale="en-US" value={null} onValueChange={onValueChange} aria-label="Date" />)
    expect(inputOf(controlled.container)).toHaveValue('')
  })

  it('commits local midnight in uncontrolled mode and empties to null without invalid state', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput locale="en-US" defaultValue={SELECTED} onValueChange={onValueChange} aria-label="Date" />,
    )
    const input = inputOf(container)
    expect(input).toHaveValue('12/20/2026')
    typeText(input, '12212026')
    const committed = onValueChange.mock.calls[0]![0] as Date
    expect(dayKey(committed)).toBe('2026-11-21')
    expect(committed.getHours()).toBe(0)
    expect(committed.getMinutes()).toBe(0)
    typeText(input, '')
    expect(input).toHaveValue('')
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    expect(input).not.toHaveAttribute('data-invalid')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('marks complete invalid dates invalid without committing and lets the user fix them', () => {
    const onValueChange = vi.fn()
    const { container } = render(<DateInput locale="en-US" onValueChange={onValueChange} aria-label="Date" />)
    const input = inputOf(container)
    typeText(input, '02312026')
    expect(input).toHaveValue('02/31/2026')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.blur(input)
    expect(input).toHaveValue('02/31/2026')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(input).toHaveAttribute('aria-invalid', 'true')

    typeText(input, '02292026')
    expect(input).toHaveValue('02/29/2026')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()

    typeText(input, '02282026')
    expect(input).toHaveValue('02/28/2026')
    expect(input).not.toHaveAttribute('data-invalid')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dayKey(onValueChange.mock.calls[0]![0] as Date)).toBe('2026-1-28')
  })

  it('validates leap years and keeps century years verbatim', () => {
    const leap = vi.fn()
    const calendar = render(<DateInput locale="en-US" onValueChange={leap} aria-label="Date" />)
    typeText(inputOf(calendar.container), '02292024')
    expect(inputOf(calendar.container)).toHaveValue('02/29/2024')
    expect(dayKey(leap.mock.calls[0]![0] as Date)).toBe('2024-1-29')

    const century = vi.fn()
    const old = render(<DateInput locale="en-US" onValueChange={century} aria-label="Date" />)
    typeText(inputOf(old.container), '01020042')
    expect(inputOf(old.container)).toHaveValue('01/02/0042')
    const committed = century.mock.calls[0]![0] as Date
    expect(committed.getFullYear()).toBe(42)
    expect(committed.getMonth()).toBe(0)
    expect(committed.getDate()).toBe(2)
  })

  it('applies inclusive bounds and the disabled predicate before committing', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput
        locale="en-US"
        onValueChange={onValueChange}
        minDate={new Date(2026, 11, 10)}
        maxDate={new Date(2026, 11, 24)}
        isDateDisabled={(date) => date.getDay() === 0}
        aria-label="Date"
      />,
    )
    const input = inputOf(container)
    typeText(input, '12092026')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()

    typeText(input, '12252026')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()

    // December 20, 2026 is a Sunday, blocked by the predicate.
    typeText(input, '12202026')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()

    typeText(input, '12102026')
    expect(input).not.toHaveAttribute('data-invalid')
    expect(dayKey(onValueChange.mock.calls[0]![0] as Date)).toBe('2026-11-10')
  })

  it('reformats the committed text when the locale or mask changes', () => {
    const view = render(<DateInput locale="en-US" defaultValue={SELECTED} aria-label="Date" />)
    expect(inputOf(view.container)).toHaveValue('12/20/2026')
    view.rerender(<DateInput locale="ru-RU" defaultValue={SELECTED} aria-label="Date" />)
    expect(inputOf(view.container)).toHaveValue('20.12.2026')
    expect(inputOf(view.container)).toHaveAttribute('placeholder', 'DD.MM.YYYY')

    const masked = render(<DateInput defaultValue={TODAY} locale="en-US" aria-label="Date" />)
    const input = inputOf(masked.container)
    masked.rerender(<DateInput defaultValue={TODAY} mask="DD.MM.YYYY" locale="en-US" aria-label="Date" />)
    expect(input.value).toBe('20.12.2026')
    masked.rerender(<DateInput defaultValue={TODAY} mask="YYYY/MM/DD" locale="en-US" aria-label="Date" />)
    expect(input.value).toBe('2026/12/20')
  })

  it('associates Field labels, description, error state and submits the masked string', () => {
    const ref = createRef<HTMLInputElement>()
    const { container, getByText } = render(
      <Form>
        <Field label="Birthday" description="Shown on your profile" error="Required">
          <DateInput ref={ref} name="birthday" locale="en-US" />
        </Field>
      </Form>,
    )
    const input = inputOf(container)
    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(ref.current).toBe(input)
    expect(input).toHaveAttribute('name', 'birthday')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const describedBy = input.getAttribute('aria-describedby') as string
    expect(describedBy).toContain(container.querySelector('[data-slot="field-description"]')!.id)
    expect(describedBy).toContain(container.querySelector('[data-slot="field-error"]')!.id)
    expect(getByText('Birthday')).toBe(label)
    typeText(input, '12202026')
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('birthday')).toBe('12/20/2026')
  })

  it('exposes the picker trigger button contract and never submits forms', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const { container } = render(
      <form onSubmit={onSubmit}>
        <DateInput locale="en-US" picker today={TODAY} aria-label="Date" />
      </form>,
    )
    expect(document.querySelector('[data-slot="calendar"]')).toBeNull()
    expect(document.querySelector('[data-slot="calendar-grid"]')).toBeNull()
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    const trigger = pickerOf(container)
    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger).toHaveAttribute('aria-label', 'Open calendar')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')
    const after = container.querySelector('[data-slot="input-after"]') as HTMLElement
    expect(after.contains(trigger)).toBe(true)
    await openPicker(container, 'sheet')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('opens a Sheet below md and a Popover above md, focusing the calendar', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const onValueChange = vi.fn()
    const narrow = render(
      <DateInput
        locale="en-US"
        picker
        today={TODAY}
        onValueChange={onValueChange}
        openLabel="Open birthday calendar"
        dialogTitle="Choose birthday"
        previousMonthLabel="Earlier month"
        nextMonthLabel="Later month"
        aria-label="Date"
      />,
    )
    const trigger = pickerOf(narrow.container)
    expect(trigger).toHaveAttribute('aria-label', 'Open birthday calendar')
    const dialog = await openPicker(narrow.container, 'sheet')
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(document.querySelector('[data-slot="sheet-title"]')).toHaveTextContent('Choose birthday')
    expect(document.querySelector('[data-slot="sheet-title"]')).toBeVisible()
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    expect(dialog.querySelector('[aria-label="Earlier month"]')).toBeInTheDocument()
    expect(dialog.querySelector('[aria-label="Later month"]')).toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(TODAY))))

    fireEvent.click(dayIn(dialog, '2026-11-15'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const committed = onValueChange.mock.calls[0]![0] as Date
    expect(dayKey(committed)).toBe('2026-11-15')
    expect(committed.getHours()).toBe(0)
    expect(inputOf(narrow.container)).toHaveValue('12/15/2026')
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))

    stubMatchMedia({ md: true, reducedMotion: true })
    const wide = render(<DateInput locale="en-US" picker today={TODAY} defaultValue={SELECTED} aria-label="Date" />)
    const popover = await openPicker(wide.container, 'popover')
    expect(popover).toHaveAttribute('role', 'dialog')
    expect(popover).toHaveAttribute('aria-label', 'Choose date')
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    expect(pickerOf(wide.container)).toHaveAttribute('aria-controls', popover.id)
    await waitFor(() => expect(document.activeElement).toBe(dayIn(popover, dayKey(SELECTED))))
  })

  it('dismisses the picker without committing through Escape and host Back', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const onValueChange = vi.fn()
    const { view, counts, connect } = renderWithHostBack(
      <DateInput locale="en-US" picker today={TODAY} onValueChange={onValueChange} aria-label="Date" />,
    )
    await connect()
    const trigger = pickerOf(view.container)
    expect(counts.acquisitions).toBe(0)

    await openPicker(view.container, 'sheet')
    expect(counts.acquisitions).toBe(1)
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(counts.releases).toBe(1))
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(onValueChange).not.toHaveBeenCalled()

    await openPicker(view.container, 'sheet')
    expect(counts.acquisitions).toBe(2)
    fireEvent.click(await screen.findByTestId('host-back'))
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(counts.releases).toBe(2))
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('forwards bounds, pins and day types into the picker Calendar', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const { container } = render(
      <DateInput
        locale="en-US"
        picker
        today={TODAY}
        minDate={new Date(2026, 11, 10)}
        maxDate={new Date(2026, 11, 24)}
        isDateDisabled={(date) => date.getDay() === 0 || date.getDay() === 6}
        pins={[new Date(2026, 11, 20), { date: new Date(2026, 11, 10), type: 'holiday' }]}
        pinTypes={{ holiday: { color: 'var(--minis-destructive)' } }}
        dayType={(date) => (date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined)}
        dayTypes={{ weekend: { color: 'var(--minis-destructive)' } }}
        aria-label="Date"
      />,
    )
    const dialog = await openPicker(container, 'sheet')
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    expect(dayIn(dialog, '2026-11-20')).toHaveAttribute('data-pinned', 'true')
    expect(dayIn(dialog, '2026-11-10')).toHaveAttribute('data-pinned', 'true')
    expect(dayIn(dialog, '2026-11-5')).toHaveAttribute('data-day-type', 'weekend')
    expect(dayIn(dialog, '2026-11-5')).toHaveAttribute('aria-disabled', 'true')
    expect(dayIn(dialog, '2026-11-11')).not.toHaveAttribute('aria-disabled')
    expect(dayIn(dialog, '2026-11-12')).toHaveAttribute('aria-disabled', 'true')
    expect(dayIn(dialog, '2026-11-15')).not.toHaveAttribute('aria-disabled')
    const dot = dayIn(dialog, '2026-11-10').querySelector('[data-slot="calendar-pin"] [data-slot="badge"]')
    expect(dot).not.toBeNull()
    expect((dot as HTMLElement).style.backgroundColor).toBe('var(--minis-destructive)')
  })

  it('disables the picker trigger with the input and passes readOnly through', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const { container } = render(<DateInput locale="en-US" picker today={TODAY} disabled aria-label="Date" />)
    const input = inputOf(container)
    const trigger = pickerOf(container)
    expect(input).toBeDisabled()
    expect(trigger).toBeDisabled()
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()

    const readOnly = render(<DateInput locale="en-US" readOnly aria-label="Date" />)
    expect(inputOf(readOnly.container)).toHaveAttribute('readonly')
  })

  it('keeps picker commits canonical while a custom mask prints the field text', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput
        mask="DD.MM.YYYY"
        picker
        today={TODAY}
        locale="en-US"
        onValueChange={onValueChange}
        aria-label="Date"
      />,
    )
    const input = inputOf(container)
    const sheet = await openPicker(container, 'sheet')
    fireEvent.click(dayIn(sheet, '2026-11-24'))
    expect(dayKey(onValueChange.mock.calls[0]?.[0] as Date)).toBe('2026-11-24')
    expect(input.value).toBe('24.12.2026')
  })

  it('marks the live current day inside the picker calendar when today is omitted', async () => {
    stubMatchMedia({ md: false, reducedMotion: true })
    const now = new Date()
    const { container } = render(<DateInput picker locale="en-US" aria-label="Date" />)
    const sheet = await openPicker(container, 'sheet')
    const today = sheet.querySelector(`[data-day="${dayKey(now)}"]`)
    expect(today).not.toBeNull()
    expect(today!.getAttribute('data-today')).toBe('true')
  })
})
