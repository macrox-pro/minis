import { ControlsContext } from '@unibridge/react'
import type { Controls } from '@unibridge/core'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { dayKey } from '../../lib/calendar-date'
import { DateInput, dateInputVariants } from './date-input'
import { Field } from './field'
import { Form } from './form'
import { inputVariants } from './input'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 20)

function stubMatchMedia(matchesMd: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query.includes('48rem') ? matchesMd : query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }) as MediaQueryList,
  )
}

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

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DateInput', () => {
  it('exports the shared Input recipe', () => {
    expect(dateInputVariants).toBe(inputVariants)
  })

  it('renders the native input with slots, ref, native props and recipe classes', () => {
    const ref = createRef<HTMLInputElement>()
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    const { container } = render(
      <DateInput
        ref={ref}
        id="birthday"
        name="birthday"
        aria-label="Birthday"
        className="max-w-xs"
        locale="en-US"
        size="lg"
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
    expect(input.className).toContain('max-w-xs')
    expect(input.className).toContain('h-control-lg')
    expect(ref.current).toBe(input)
    expect(container.querySelector('[data-slot="input-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="date-input-picker"]')).toBeNull()
    expect(dateInputVariants({ size: 'sm' }).split(' ')).toContain('h-control-sm')
    expect(dateInputVariants().split(' ')).toContain('h-control-md')
    fireEvent.focus(input)
    fireEvent.blur(input)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('derives the placeholder and commit order from the locale', () => {
    const { container: ru } = render(<DateInput locale="ru-RU" aria-label="Date" />)
    const ruInput = inputOf(ru)
    expect(ruInput).toHaveAttribute('placeholder', 'DD.MM.YYYY')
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

  it('commits a local-midnight Date in controlled and uncontrolled modes', () => {
    const onUncontrolled = vi.fn()
    const uncontrolled = render(<DateInput locale="en-US" onValueChange={onUncontrolled} aria-label="Date" />)
    typeText(inputOf(uncontrolled.container), '12202026')
    expect(inputOf(uncontrolled.container)).toHaveValue('12/20/2026')
    const committed = onUncontrolled.mock.calls[0]![0] as Date
    expect(dayKey(committed)).toBe('2026-11-20')
    expect(committed.getHours()).toBe(0)
    expect(committed.getMinutes()).toBe(0)

    const onControlled = vi.fn()
    const controlled = render(
      <DateInput locale="en-US" value={SELECTED} onValueChange={onControlled} aria-label="Date" />,
    )
    expect(inputOf(controlled.container)).toHaveValue('12/20/2026')
    typeText(inputOf(controlled.container), '12212026')
    expect(onControlled).toHaveBeenCalledTimes(1)
    expect(dayKey(onControlled.mock.calls[0]![0] as Date)).toBe('2026-11-21')
    // The controlled value still owns the field until the parent updates it.
    expect(inputOf(controlled.container)).toHaveValue('12/20/2026')
    controlled.rerender(
      <DateInput locale="en-US" value={new Date(2026, 11, 21)} onValueChange={onControlled} aria-label="Date" />,
    )
    expect(inputOf(controlled.container)).toHaveValue('12/21/2026')
    controlled.rerender(<DateInput locale="en-US" value={null} onValueChange={onControlled} aria-label="Date" />)
    expect(inputOf(controlled.container)).toHaveValue('')
  })

  it('empties to null and clears invalid state', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput locale="en-US" defaultValue={SELECTED} onValueChange={onValueChange} aria-label="Date" />,
    )
    const input = inputOf(container)
    expect(input).toHaveValue('12/20/2026')
    typeText(input, '')
    expect(input).toHaveValue('')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith(null)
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

  it('reformats the committed value when the locale pattern changes', () => {
    const { container, rerender } = render(<DateInput locale="en-US" defaultValue={SELECTED} aria-label="Date" />)
    expect(inputOf(container)).toHaveValue('12/20/2026')
    rerender(<DateInput locale="ru-RU" defaultValue={SELECTED} aria-label="Date" />)
    expect(inputOf(container)).toHaveValue('20.12.2026')
    expect(inputOf(container)).toHaveAttribute('placeholder', 'DD.MM.YYYY')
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

  it('keeps closed picker fields free of calendar and portal nodes', () => {
    render(<DateInput locale="en-US" picker aria-label="Date" />)
    expect(document.querySelector('[data-slot="calendar"]')).toBeNull()
    expect(document.querySelector('[data-slot="calendar-grid"]')).toBeNull()
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
  })

  it('exposes the picker trigger button contract and never submits forms', async () => {
    stubMatchMedia(false)
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const { container } = render(
      <form onSubmit={onSubmit}>
        <DateInput locale="en-US" picker today={TODAY} aria-label="Date" size="lg" className="h-14 pe-0" />
      </form>,
    )
    const trigger = pickerOf(container)
    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger).toHaveAttribute('aria-label', 'Open calendar')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')
    expect(trigger.className).toContain('size-control-sm')
    const after = container.querySelector('[data-slot="input-after"]') as HTMLElement
    expect(after.contains(trigger)).toBe(true)
    expect(inputOf(container).className).toContain('pe-[calc(')
    expect(inputOf(container)).toHaveClass('h-14')
    expect(inputOf(container)).not.toHaveClass('h-control-lg')
    expect(inputOf(container)).not.toHaveClass('pe-0')
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('opens a bottom Sheet below md, commits a pressed day, closes and returns focus', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput locale="en-US" picker today={TODAY} onValueChange={onValueChange} aria-label="Date" />,
    )
    const trigger = pickerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(document.querySelector('[data-slot="sheet-title"]')).toHaveTextContent('Choose date')
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(TODAY))))

    fireEvent.click(dayIn(dialog, '2026-11-15'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const committed = onValueChange.mock.calls[0]![0] as Date
    expect(dayKey(committed)).toBe('2026-11-15')
    expect(committed.getHours()).toBe(0)
    expect(inputOf(container)).toHaveValue('12/15/2026')
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('opens a Popover at or above md with the shared calendar width', async () => {
    stubMatchMedia(true)
    const { container } = render(
      <DateInput locale="en-US" picker today={TODAY} defaultValue={SELECTED} aria-label="Date" />,
    )
    const trigger = pickerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
      expect(popover).not.toBeNull()
      return popover as HTMLElement
    })
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-label', 'Choose date')
    expect(document.querySelector('[data-slot="popover-content"]')?.className).toContain(
      'w-[min(20rem,calc(100vw-1rem))]',
    )
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(SELECTED))))
  })

  it('dismisses the Sheet without committing via Escape, backdrop and host back', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const release = vi.fn()
    const acquire = vi.fn((_config: { onClick: () => void }) => ({ update: vi.fn(), release }))
    const controls = { backButton: { acquire } } as unknown as Controls
    const { container } = render(
      <ControlsContext value={controls}>
        <DateInput locale="en-US" picker today={TODAY} onValueChange={onValueChange} aria-label="Date" />
      </ControlsContext>,
    )
    const trigger = pickerOf(container)
    expect(acquire).not.toHaveBeenCalled()

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    await waitFor(() => expect(acquire).toHaveBeenCalledTimes(1))
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(onValueChange).not.toHaveBeenCalled()

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet-backdrop"]')).not.toBeNull())
    fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()

    fireEvent.click(trigger)
    await waitFor(() => expect(acquire.mock.calls.length).toBeGreaterThanOrEqual(2))
    const latestConfig = acquire.mock.calls.at(-1)![0]
    latestConfig.onClick()
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(release).toHaveBeenCalled())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('dismisses the Popover without committing via Escape and outside press', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput locale="en-US" picker today={TODAY} onValueChange={onValueChange} aria-label="Date" />,
    )
    const trigger = pickerOf(container)
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(onValueChange).not.toHaveBeenCalled()

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('forwards bounds, disabled days, locale, today, pins and day types into the picker Calendar', async () => {
    stubMatchMedia(false)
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
    fireEvent.click(pickerOf(container))
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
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
    stubMatchMedia(false)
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
})

describe('DateInput mask', () => {
  it('weaves digits into an explicit day-first mask and commits canonically', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput mask="DD.MM.YYYY" locale="en-US" onValueChange={onValueChange} aria-label="Date" />,
    )
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'DD.MM.YYYY')
    typeText(input, '20122026')
    expect(input.value).toBe('20.12.2026')
    const committed = onValueChange.mock.calls[0]?.[0] as Date
    expect(dayKey(committed)).toBe('2026-11-20')
    typeText(input, '20132026')
    expect(input.value).toBe('20.13.2026')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(dayKey(onValueChange.mock.calls[0]?.[0] as Date)).toBe('2026-11-20')
  })

  it('weaves a year-first reordered mask in mask order', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput mask="YYYY-MM-DD" locale="en-US" onValueChange={onValueChange} aria-label="Date" />,
    )
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'YYYY-MM-DD')
    typeText(input, '20261220')
    expect(input.value).toBe('2026-12-20')
    expect(dayKey(onValueChange.mock.calls[0]?.[0] as Date)).toBe('2026-11-20')
  })

  it('supports varied and empty separators', () => {
    const onValueChange = vi.fn()
    const mixed = render(<DateInput mask="DD.MM-YYYY" locale="en-US" onValueChange={onValueChange} aria-label="Date" />)
    const mixedInput = inputOf(mixed.container)
    typeText(mixedInput, '20122026')
    expect(mixedInput.value).toBe('20.12-2026')
    expect(dayKey(onValueChange.mock.calls[0]?.[0] as Date)).toBe('2026-11-20')

    const compact = render(<DateInput mask="DDMMYYYY" locale="en-US" onValueChange={onValueChange} aria-label="Date" />)
    const compactInput = inputOf(compact.container)
    expect(compactInput).toHaveAttribute('placeholder', 'DDMMYYYY')
    typeText(compactInput, '20122026')
    expect(compactInput.value).toBe('20122026')
    expect(dayKey(onValueChange.mock.calls[1]?.[0] as Date)).toBe('2026-11-20')
  })

  it('falls back to the locale format for a malformed mask, including numeric literals', () => {
    const { container } = render(<DateInput mask="DDxMMxYYYY" locale="en-US" aria-label="Date" />)
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'MM/DD/YYYY')
    typeText(input, '12202026')
    expect(input.value).toBe('12/20/2026')
    const { container: numeric } = render(<DateInput mask="DD1MMYYYY" locale="en-US" aria-label="Date" />)
    const numericInput = inputOf(numeric)
    expect(numericInput).toHaveAttribute('placeholder', 'MM/DD/YYYY')
    typeText(numericInput, '12202026')
    expect(numericInput.value).toBe('12/20/2026')
    const { container: ru } = render(<DateInput mask="hh:mm" locale="ru-RU" aria-label="Date" />)
    expect(inputOf(ru)).toHaveAttribute('placeholder', 'DD.MM.YYYY')
  })

  it('resynchronizes the text when the mask changes on a committed value', () => {
    const onValueChange = vi.fn()
    const view = render(
      <DateInput defaultValue={TODAY} locale="en-US" onValueChange={onValueChange} aria-label="Date" />,
    )
    const input = inputOf(view.container)
    expect(input.value).toBe('12/20/2026')
    view.rerender(
      <DateInput
        defaultValue={TODAY}
        mask="DD.MM.YYYY"
        locale="en-US"
        onValueChange={onValueChange}
        aria-label="Date"
      />,
    )
    expect(input.value).toBe('20.12.2026')
    view.rerender(
      <DateInput
        defaultValue={TODAY}
        mask="YYYY/MM/DD"
        locale="en-US"
        onValueChange={onValueChange}
        aria-label="Date"
      />,
    )
    expect(input.value).toBe('2026/12/20')
  })

  it('keeps picker commits canonical while a custom mask prints the field text', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const { container } = render(
      <DateInput mask="DD.MM.YYYY" picker locale="en-US" onValueChange={onValueChange} aria-label="Date" />,
    )
    const input = inputOf(container)
    fireEvent.click(pickerOf(container))
    const sheet = await waitFor(() => {
      const overlay = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(overlay, 'date sheet should open').not.toBeNull()
      return overlay as HTMLElement
    })
    fireEvent.click(dayIn(sheet, '2026-11-24'))
    expect(dayKey(onValueChange.mock.calls[0]?.[0] as Date)).toBe('2026-11-24')
    expect(input.value).toBe('24.12.2026')
  })

  it('marks the live current day inside the picker calendar when today is omitted', async () => {
    stubMatchMedia(false)
    try {
      const now = new Date()
      const { container } = render(<DateInput picker locale="en-US" aria-label="Date" />)
      fireEvent.click(pickerOf(container))
      const sheet = await waitFor(() => {
        const overlay = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
        expect(overlay, 'date sheet should open').not.toBeNull()
        return overlay as HTMLElement
      })
      const today = sheet.querySelector(`[data-day="${dayKey(now)}"]`)
      expect(today).not.toBeNull()
      expect(today!.getAttribute('data-today')).toBe('true')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
