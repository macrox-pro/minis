import { ControlsContext } from '@unibridge/react'
import type { Controls } from '@unibridge/core'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import * as minis from '@macrox-pro/minis'
import { Field } from './field'
import { Form } from './form'
import { inputVariants } from './input'
import { TimeInput, timeInputVariants } from './time-input'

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
  const input = container.querySelector<HTMLInputElement>('[data-slot="time-input"]')
  expect(input, 'time-input should render').not.toBeNull()
  return input as HTMLInputElement
}

function pickerOf(container: HTMLElement): HTMLButtonElement {
  const picker = container.querySelector<HTMLButtonElement>('[data-slot="time-input-picker"]')
  expect(picker, 'time-input picker button should render').not.toBeNull()
  return picker as HTMLButtonElement
}

function optionIn(overlay: HTMLElement, column: 'hours' | 'minutes', value: string): HTMLButtonElement {
  const option = overlay.querySelector<HTMLButtonElement>(
    `[data-slot="time-picker-option"][data-column="${column}"][data-value="${value}"]`,
  )
  expect(option, `${column} option ${value} should render`).not.toBeNull()
  return option as HTMLButtonElement
}

function optionsIn(overlay: HTMLElement, column: 'hours' | 'minutes'): HTMLButtonElement[] {
  return Array.from(
    overlay.querySelectorAll<HTMLButtonElement>(`[data-slot="time-picker-option"][data-column="${column}"]`),
  )
}

function typeText(input: HTMLInputElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('TimeInput', () => {
  it('exports the shared Input recipe', () => {
    expect(timeInputVariants).toBe(inputVariants)
  })

  it('shares the public TimePicker wheel and variants from the root barrel', () => {
    expect(typeof minis.TimePicker).toBe('function')
    expect(typeof minis.timePickerVariants).toBe('function')
  })

  it('renders the native input with slots, ref, native props and recipe classes', () => {
    const ref = createRef<HTMLInputElement>()
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    const { container } = render(
      <TimeInput
        ref={ref}
        id="reminder"
        name="reminder"
        aria-label="Reminder time"
        className="max-w-xs"
        size="lg"
        onFocus={onFocus}
        onBlur={onBlur}
      />,
    )
    const input = inputOf(container)
    expect(input.tagName).toBe('INPUT')
    expect(input).toHaveAttribute('id', 'reminder')
    expect(input).toHaveAttribute('name', 'reminder')
    expect(input).toHaveAttribute('aria-label', 'Reminder time')
    expect(input).toHaveAttribute('placeholder', 'HH:mm')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    expect(input.className).toContain('max-w-xs')
    expect(input.className).toContain('h-control-lg')
    expect(ref.current).toBe(input)
    expect(container.querySelector('[data-slot="input-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="time-input-picker"]')).toBeNull()
    expect(timeInputVariants({ size: 'sm' }).split(' ')).toContain('h-control-sm')
    expect(timeInputVariants().split(' ')).toContain('h-control-md')
    fireEvent.focus(input)
    fireEvent.blur(input)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('masks digits into HH:mm and commits canonical 24-hour values', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    typeText(input, '0930')
    expect(input).toHaveValue('09:30')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')

    typeText(input, '09:30')
    expect(input).toHaveValue('09:30')
    typeText(input, '2359')
    expect(input).toHaveValue('23:59')
    expect(onValueChange).toHaveBeenLastCalledWith('23:59')
    typeText(input, '093015')
    expect(input).toHaveValue('09:30')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
  })

  it('accepts 00:00 and normalizes an initial defaultValue', () => {
    const { container: normalized } = render(<TimeInput defaultValue="8:5" aria-label="Time" />)
    expect(inputOf(normalized)).toHaveValue('08:05')

    const onValueChange = vi.fn()
    const { container } = render(<TimeInput onValueChange={onValueChange} aria-label="Time" />)
    typeText(inputOf(container), '0000')
    expect(inputOf(container)).toHaveValue('00:00')
    expect(onValueChange).toHaveBeenLastCalledWith('00:00')
  })

  it('keeps partial text without committing and keeps it on blur', () => {
    const onValueChange = vi.fn()
    const onBlur = vi.fn()
    const { container } = render(<TimeInput onValueChange={onValueChange} onBlur={onBlur} aria-label="Time" />)
    const input = inputOf(container)
    typeText(input, '09')
    expect(input).toHaveValue('09')
    fireEvent.blur(input)
    expect(input).toHaveValue('09')
    expect(input).not.toHaveAttribute('data-invalid')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledTimes(1)

    typeText(input, '093')
    expect(input).toHaveValue('09:3')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('commits null for an empty field', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput defaultValue="09:30" onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    expect(input).toHaveValue('09:30')
    typeText(input, '')
    expect(input).toHaveValue('')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith(null)
    expect(input).not.toHaveAttribute('data-invalid')
  })

  it('marks complete out-of-range values invalid without committing and recovers', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    typeText(input, '2400')
    expect(input).toHaveValue('24:00')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.blur(input)
    expect(input).toHaveValue('24:00')
    expect(input).toHaveAttribute('data-invalid', 'true')

    typeText(input, '1260')
    expect(input).toHaveValue('12:60')
    expect(input).toHaveAttribute('data-invalid', 'true')
    expect(onValueChange).not.toHaveBeenCalled()

    typeText(input, '1230')
    expect(input).toHaveValue('12:30')
    expect(input).not.toHaveAttribute('data-invalid')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('12:30')
  })

  it('resynchronizes the text when a controlled value changes', () => {
    const onValueChange = vi.fn()
    const view = render(<TimeInput value="09:30" onValueChange={onValueChange} aria-label="Time" />)
    expect(inputOf(view.container)).toHaveValue('09:30')
    typeText(inputOf(view.container), '0815')
    expect(onValueChange).toHaveBeenLastCalledWith('08:15')
    // The controlled value still owns the field until the parent updates it.
    expect(inputOf(view.container)).toHaveValue('09:30')
    view.rerender(<TimeInput value="10:45" onValueChange={onValueChange} aria-label="Time" />)
    expect(inputOf(view.container)).toHaveValue('10:45')
    view.rerender(<TimeInput value={null} onValueChange={onValueChange} aria-label="Time" />)
    expect(inputOf(view.container)).toHaveValue('')
  })

  it('associates Field labels, description, error state and submits the masked string', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(
      <Form>
        <Field label="Reminder" description="24-hour time" error="Required">
          <TimeInput ref={ref} name="reminder" />
        </Field>
      </Form>,
    )
    const input = inputOf(container)
    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(ref.current).toBe(input)
    expect(input).toHaveAttribute('name', 'reminder')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const describedBy = input.getAttribute('aria-describedby') as string
    expect(describedBy).toContain(container.querySelector('[data-slot="field-description"]')!.id)
    expect(describedBy).toContain(container.querySelector('[data-slot="field-error"]')!.id)
    typeText(input, '0930')
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('reminder')).toBe('09:30')
  })

  it('keeps closed picker fields free of grids and portals', () => {
    render(<TimeInput picker aria-label="Time" />)
    expect(document.querySelector('[data-slot="time-input-panel"]')).toBeNull()
    expect(document.querySelector('[data-slot="time-picker"]')).toBeNull()
    expect(document.querySelector('[data-slot="time-picker-option"]')).toBeNull()
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
  })

  it('exposes the picker trigger button contract', async () => {
    stubMatchMedia(false)
    const { container } = render(<TimeInput picker aria-label="Time" size="lg" className="h-14 pe-0" />)
    const trigger = pickerOf(container)
    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger).toHaveAttribute('aria-label', 'Open time picker')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')
    expect(trigger.className).toContain('size-control-sm')
    expect(container.querySelector('[data-slot="input-after"]')!.contains(trigger)).toBe(true)
    expect(inputOf(container).className).toContain('pe-[calc(')
    expect(inputOf(container)).toHaveClass('h-14')
    expect(inputOf(container)).not.toHaveClass('h-control-lg')
    expect(inputOf(container)).not.toHaveClass('pe-0')
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens the hour and minute columns with minuteStep options and commits without closing', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput picker minuteStep={15} onValueChange={onValueChange} aria-label="Time" />)
    const trigger = pickerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    expect(document.querySelector('[data-slot="sheet-title"]')).toHaveTextContent('Choose time')
    expect(dialog.querySelector('[data-slot="time-picker"]')).not.toBeNull()
    expect(dialog.querySelectorAll('[data-slot="time-picker-scroller"]')).toHaveLength(2)
    expect(optionsIn(dialog, 'hours')).toHaveLength(24)
    expect(optionsIn(dialog, 'minutes').map((option) => option.textContent)).toEqual(['00', '15', '30', '45'])
    expect(optionIn(dialog, 'hours', '00')).toHaveAttribute('aria-selected', 'false')
    expect(optionIn(dialog, 'minutes', '00')).toHaveAttribute('aria-selected', 'false')
    expect(optionIn(dialog, 'hours', '00')).toHaveAttribute('data-placeholder', 'true')
    await waitFor(() => expect(document.activeElement).toBe(optionIn(dialog, 'hours', '00')))

    fireEvent.click(optionIn(dialog, 'hours', '09'))
    expect(onValueChange).toHaveBeenLastCalledWith('09:00')
    expect(inputOf(container)).toHaveValue('09:00')
    // The overlay stays open for the second column.
    expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull()
    expect(optionIn(dialog, 'hours', '09')).toHaveAttribute('aria-selected', 'true')
    expect(optionIn(dialog, 'minutes', '00')).toHaveAttribute('aria-selected', 'true')

    fireEvent.click(optionIn(dialog, 'minutes', '30'))
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
    expect(inputOf(container)).toHaveValue('09:30')
    expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull()
    expect(optionIn(dialog, 'minutes', '30')).toHaveAttribute('aria-selected', 'true')
  })

  it('keeps an off-step current minute visible and selected in the picker', async () => {
    stubMatchMedia(true)
    const { container } = render(<TimeInput picker minuteStep={15} value="09:07" aria-label="Time" />)
    fireEvent.click(pickerOf(container))
    const dialog = await waitFor(() => {
      const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
      expect(popover).not.toBeNull()
      return popover as HTMLElement
    })
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-label', 'Choose time')
    expect(document.querySelector('[data-slot="popover-content"]')?.className).toContain(
      'w-[min(20rem,calc(100vw-1rem))]',
    )
    expect(optionsIn(dialog, 'minutes').map((option) => option.textContent)).toEqual(['00', '07', '15', '30', '45'])
    expect(optionIn(dialog, 'minutes', '07')).toHaveAttribute('aria-selected', 'true')
    expect(optionIn(dialog, 'hours', '09')).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(document.activeElement).toBe(optionIn(dialog, 'hours', '09')))
  })

  it('normalizes invalid minuteStep values to 1', async () => {
    stubMatchMedia(false)
    const { container } = render(<TimeInput picker minuteStep={0} aria-label="Time" />)
    fireEvent.click(pickerOf(container))
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    expect(optionsIn(dialog, 'minutes')).toHaveLength(60)
  })

  it('roves focus and commits immediately inside each wheel column', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput picker onValueChange={onValueChange} aria-label="Time" />)
    fireEvent.click(pickerOf(container))
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    const hour00 = optionIn(dialog, 'hours', '00')
    await waitFor(() => expect(document.activeElement).toBe(hour00))
    expect(hour00).toHaveAttribute('tabindex', '0')
    expect(optionIn(dialog, 'hours', '01')).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(hour00, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionIn(dialog, 'hours', '01'))
    expect(onValueChange).toHaveBeenLastCalledWith('01:00')
    expect(optionIn(dialog, 'hours', '01')).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' })
    expect(document.activeElement).toBe(optionIn(dialog, 'hours', '23'))
    expect(onValueChange).toHaveBeenLastCalledWith('23:00')
    const callsAtEnd = onValueChange.mock.calls.length
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionIn(dialog, 'hours', '23'))
    expect(onValueChange).toHaveBeenCalledTimes(callsAtEnd)
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Home' })
    expect(document.activeElement).toBe(optionIn(dialog, 'hours', '00'))
    expect(onValueChange).toHaveBeenLastCalledWith('00:00')
    const callsAtHome = onValueChange.mock.calls.length
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(optionIn(dialog, 'hours', '00'))
    expect(onValueChange).toHaveBeenCalledTimes(callsAtHome)
    expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull()

    const minute = optionIn(dialog, 'minutes', '00')
    minute.focus()
    fireEvent.keyDown(minute, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionIn(dialog, 'minutes', '01'))
    expect(onValueChange).toHaveBeenLastCalledWith('00:01')
  })

  it('dismisses the Sheet keeping committed values, via Escape, backdrop and host back', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const release = vi.fn()
    const acquire = vi.fn((_config: { onClick: () => void }) => ({ update: vi.fn(), release }))
    const controls = { backButton: { acquire } } as unknown as Controls
    const { container } = render(
      <ControlsContext value={controls}>
        <TimeInput picker onValueChange={onValueChange} aria-label="Time" />
      </ControlsContext>,
    )
    const trigger = pickerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    fireEvent.click(optionIn(dialog, 'hours', '09'))
    fireEvent.click(optionIn(dialog, 'minutes', '45'))
    expect(onValueChange).toHaveBeenLastCalledWith('09:45')
    await waitFor(() => expect(acquire).toHaveBeenCalledTimes(1))
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(inputOf(container)).toHaveValue('09:45')
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(onValueChange).toHaveBeenLastCalledWith('09:45')

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet-backdrop"]')).not.toBeNull())
    fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(inputOf(container)).toHaveValue('09:45')

    fireEvent.click(trigger)
    await waitFor(() => expect(acquire.mock.calls.length).toBeGreaterThanOrEqual(2))
    acquire.mock.calls.at(-1)![0].onClick()
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(release).toHaveBeenCalled())
    expect(inputOf(container)).toHaveValue('09:45')
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('dismisses the Popover keeping committed values and returns focus', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput picker onValueChange={onValueChange} aria-label="Time" />)
    const trigger = pickerOf(container)
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    const dialog = document.querySelector('[data-slot="popover"]') as HTMLElement
    fireEvent.click(optionIn(dialog, 'hours', '12'))
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(inputOf(container)).toHaveValue('12:00')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(document.activeElement).toBe(trigger))

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(inputOf(container)).toHaveValue('12:00')
  })

  it('disables the picker trigger with the input and passes readOnly through', async () => {
    stubMatchMedia(false)
    const { container } = render(<TimeInput picker disabled aria-label="Time" />)
    const trigger = pickerOf(container)
    expect(inputOf(container)).toBeDisabled()
    expect(trigger).toBeDisabled()
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()

    const readOnly = render(<TimeInput readOnly aria-label="Time" />)
    expect(inputOf(readOnly.container)).toHaveAttribute('readonly')
  })
})

describe('TimeInput mask', () => {
  it('weaves digits into a custom dot mask and commits canonically', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput mask="HH.mm" onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'HH.mm')
    typeText(input, '0930')
    expect(input.value).toBe('09.30')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
    typeText(input, '0960')
    expect(input.value).toBe('09.60')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
  })

  it('parses a reordered minutes-first mask into the canonical value', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput mask="mm-HH" onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'mm-HH')
    typeText(input, '3009')
    expect(input.value).toBe('30-09')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
    typeText(input, '6030')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('weaves empty-separator masks digit by digit', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput mask="HHmm" onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'HHmm')
    typeText(input, '0930')
    expect(input.value).toBe('0930')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
  })

  it('falls back to HH:mm for a malformed mask, including numeric literals, and prints canonically', () => {
    const onValueChange = vi.fn()
    const { container } = render(<TimeInput mask="HHxmm" onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(container)
    expect(input).toHaveAttribute('placeholder', 'HH:mm')
    typeText(input, '0930')
    expect(input.value).toBe('09:30')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
    const { container: numeric } = render(<TimeInput mask="HH2mm" onValueChange={onValueChange} aria-label="Time" />)
    const numericInput = inputOf(numeric)
    expect(numericInput).toHaveAttribute('placeholder', 'HH:mm')
    typeText(numericInput, '0930')
    expect(numericInput.value).toBe('09:30')
  })

  it('resynchronizes the text when the mask changes on a committed value', () => {
    const onValueChange = vi.fn()
    const view = render(<TimeInput defaultValue="09:30" onValueChange={onValueChange} aria-label="Time" />)
    const input = inputOf(view.container)
    expect(input.value).toBe('09:30')
    view.rerender(<TimeInput defaultValue="09:30" mask="HH.mm" onValueChange={onValueChange} aria-label="Time" />)
    expect(input.value).toBe('09.30')
    view.rerender(<TimeInput defaultValue="09:30" mask="mm HH" onValueChange={onValueChange} aria-label="Time" />)
    expect(input.value).toBe('30 09')
  })

  it('keeps picker commits canonical while the mask prints the field text', async () => {
    vi.stubGlobal(
      'matchMedia',
      (query: string) =>
        ({
          matches: query.includes('48rem'),
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          addListener: () => undefined,
          removeListener: () => undefined,
          dispatchEvent: () => false,
          onchange: null,
        }) as MediaQueryList,
    )
    try {
      const onValueChange = vi.fn()
      const { container } = render(<TimeInput mask="HH.mm" picker onValueChange={onValueChange} aria-label="Time" />)
      fireEvent.click(pickerOf(container))
      const dialog = await waitFor(() => {
        const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
        expect(popover, 'time popover should open').not.toBeNull()
        return popover as HTMLElement
      })
      fireEvent.click(optionIn(dialog, 'hours', '09'))
      expect(onValueChange).toHaveBeenLastCalledWith('09:00')
      fireEvent.click(optionIn(dialog, 'minutes', '30'))
      expect(onValueChange).toHaveBeenLastCalledWith('09:30')
      expect(inputOf(container).value).toBe('09.30')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('keeps a reordered mask in sync between manual typing and the picker wheel', async () => {
    stubMatchMedia(true)
    try {
      const onValueChange = vi.fn()
      const { container } = render(<TimeInput mask="mm-HH" picker onValueChange={onValueChange} aria-label="Time" />)
      const input = inputOf(container)
      typeText(input, '3009')
      expect(input.value).toBe('30-09')
      fireEvent.click(pickerOf(container))
      const dialog = await waitFor(() => {
        const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
        expect(popover, 'time popover should open').not.toBeNull()
        return popover as HTMLElement
      })
      const columns = Array.from(dialog.querySelectorAll<HTMLElement>('[data-slot="time-picker-column"]'))
      expect(columns.map((column) => column.dataset.column)).toEqual(['minutes', 'hours'])
      expect(dialog.querySelector('[data-slot="time-picker-separator"]')).toHaveTextContent('-')
      expect(optionIn(dialog, 'hours', '09')).toHaveAttribute('aria-selected', 'true')
      expect(optionIn(dialog, 'minutes', '30')).toHaveAttribute('aria-selected', 'true')

      fireEvent.click(optionIn(dialog, 'hours', '14'))
      expect(onValueChange).toHaveBeenLastCalledWith('14:30')
      expect(input.value).toBe('30-14')
      expect(optionIn(dialog, 'hours', '14')).toHaveAttribute('aria-selected', 'true')

      typeText(input, '4514')
      expect(input.value).toBe('45-14')
      expect(onValueChange).toHaveBeenLastCalledWith('14:45')
      await waitFor(() => expect(optionIn(dialog, 'minutes', '45')).toHaveAttribute('aria-selected', 'true'))
      expect(optionIn(dialog, 'hours', '14')).toHaveAttribute('aria-selected', 'true')
      expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
