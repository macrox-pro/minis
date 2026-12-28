import { ControlsContext } from '@unibridge/react'
import type { Controls } from '@unibridge/core'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { dayKey } from '../../lib/calendar-date'
import { DatePicker, datePickerVariants } from './date-picker'
import { Field } from './field'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 14)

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

function triggerOf(container: HTMLElement): HTMLButtonElement {
  const trigger = container.querySelector<HTMLButtonElement>('[data-slot="date-picker"]')
  expect(trigger, 'date-picker trigger should render').not.toBeNull()
  return trigger as HTMLButtonElement
}

function dayIn(overlay: HTMLElement, key: string): HTMLButtonElement {
  const day = overlay.querySelector<HTMLButtonElement>(`[data-slot="calendar-day"][data-day="${key}"]`)
  expect(day, `day ${key} should render`).not.toBeNull()
  return day as HTMLButtonElement
}

function medium(date: Date, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DatePicker', () => {
  it('renders the trigger button slot, ref, className and native props', () => {
    const ref = createRef<HTMLButtonElement>()
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    const { container, getByText } = render(
      <DatePicker
        ref={ref}
        id="pickup"
        name="pickup"
        aria-label="Pickup date"
        className="max-w-xs"
        placeholder="Choose a day"
        size="lg"
        today={TODAY}
        onFocus={onFocus}
        onBlur={onBlur}
      />,
    )
    const trigger = triggerOf(container)
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger).toHaveAttribute('id', 'pickup')
    expect(trigger).toHaveAttribute('name', 'pickup')
    expect(trigger).toHaveAttribute('aria-label', 'Pickup date')
    expect(trigger).toHaveAttribute('data-placeholder', 'true')
    expect(trigger).toHaveTextContent('Choose a day')
    expect(trigger.className).toContain('max-w-xs')
    expect(trigger.className).toContain('h-control-lg')
    expect(trigger.className).toContain('text-muted-foreground')
    expect(ref.current).toBe(trigger)
    expect(getByText('Choose a day')).toBe(trigger)
    fireEvent.focus(trigger)
    fireEvent.blur(trigger)
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('shows the default placeholder or the formatted selected date by locale', () => {
    const { container: empty } = render(<DatePicker today={TODAY} />)
    expect(triggerOf(empty)).toHaveTextContent('Select date')
    expect(datePickerVariants({ size: 'sm' }).split(' ')).toContain('h-control-sm')

    const { container } = render(<DatePicker defaultValue={SELECTED} locale="ru-RU" today={TODAY} />)
    const trigger = triggerOf(container)
    expect(trigger).toHaveTextContent(medium(SELECTED, 'ru-RU'))
    expect(trigger).not.toHaveAttribute('data-placeholder')
    expect(trigger).not.toHaveClass('text-muted-foreground')
  })

  it('renders a disabled trigger that does not open', async () => {
    const { container } = render(<DatePicker disabled today={TODAY} />)
    const trigger = triggerOf(container)
    expect(trigger).toBeDisabled()
    expect(trigger.className).toContain('disabled:opacity-disabled')
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
  })

  it('opens a bottom Sheet with the default Calendar below md and wires ARIA links', async () => {
    stubMatchMedia(false)
    const onOpenChange = vi.fn()
    const { container } = render(
      <DatePicker onOpenChange={onOpenChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    const trigger = triggerOf(container)
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')

    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(document.querySelector('[data-slot="sheet-title"]')).toHaveTextContent('Choose date')
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    expect(onOpenChange).toHaveBeenCalledWith(true)

    // Focus moves into the calendar on the tab-stop day (today without a selection).
    await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(TODAY))))
  })

  it('honours a custom placeholder and dialogTitle', async () => {
    stubMatchMedia(true)
    const { container } = render(
      <DatePicker placeholder="Pick a day" dialogTitle="Pickup day" today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    const trigger = triggerOf(container)
    expect(trigger).toHaveTextContent('Pick a day')
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
      expect(popover).not.toBeNull()
      return popover as HTMLElement
    })
    expect(dialog).toHaveAttribute('aria-label', 'Pickup day')
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
  })

  it('opens a Popover with the Calendar at or above md', async () => {
    stubMatchMedia(true)
    const { container, getByRole } = render(
      <DatePicker defaultValue={SELECTED} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => getByRole('dialog', { name: 'Choose date' }))
    expect(dialog).toHaveAttribute('data-slot', 'popover')
    expect(document.querySelector('[data-slot="popover-content"]')?.className).toContain(
      'w-[min(20rem,calc(100vw-1rem))]',
    )
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(SELECTED))))
  })

  it('commits a pressed day, closes the overlay and returns focus to the trigger', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    const { container } = render(
      <DatePicker
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    fireEvent.click(dayIn(dialog, '2026-11-15'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const committed = onValueChange.mock.calls[0]![0] as Date
    expect(dayKey(committed)).toBe('2026-11-15')
    expect(committed.getHours()).toBe(0)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(trigger).toHaveTextContent(medium(new Date(2026, 11, 15)))
    expect(trigger).not.toHaveAttribute('data-placeholder')
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('respects controlled and uncontrolled value updates', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(
      <DatePicker value={SELECTED} onValueChange={onValueChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
      expect(popover).not.toBeNull()
      return popover as HTMLElement
    })
    fireEvent.click(dayIn(dialog, '2026-11-18'))
    expect(dayKey(onValueChange.mock.calls[0]![0] as Date)).toBe('2026-11-18')
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    // Controlled: the trigger still shows the caller's value.
    expect(trigger).toHaveTextContent(medium(SELECTED))
    view.rerender(
      <DatePicker
        value={new Date(2026, 11, 18)}
        onValueChange={onValueChange}
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    expect(trigger).toHaveTextContent(medium(new Date(2026, 11, 18)))
  })

  it('closes on Escape and on a click of the trigger without committing', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    const { container } = render(
      <DatePicker
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
      />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(document.activeElement).toBe(trigger))

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('closes the Popover on Escape and on an outside press without committing', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const { container } = render(
      <DatePicker onValueChange={onValueChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('closes the Sheet on a backdrop press without committing', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const { container } = render(
      <DatePicker onValueChange={onValueChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet-backdrop"]')).not.toBeNull())
    fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('cancels opening when the caller onClick calls preventDefault', async () => {
    stubMatchMedia(false)
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const { container } = render(<DatePicker onClick={onClick} today={TODAY} locale="en-US" weekStartsOn={1} />)
    fireEvent.click(triggerOf(container))
    expect(onClick).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())

    stubMatchMedia(true)
    const wide = render(
      <DatePicker onClick={(event) => event.preventDefault()} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    fireEvent.click(triggerOf(wide.container))
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
  })

  it('supports controlled and uncontrolled open state', async () => {
    stubMatchMedia(true)
    const onOpenChange = vi.fn()
    const view = render(
      <DatePicker open={false} onOpenChange={onOpenChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
    )
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    fireEvent.click(triggerOf(view.container))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    // Controlled and unchanged: the overlay stays closed.
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    view.rerender(<DatePicker open onOpenChange={onOpenChange} today={TODAY} locale="en-US" weekStartsOn={1} />)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    // Controlled and still open: Escape does not close until the caller updates `open`.
    expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
    view.rerender(<DatePicker open={false} onOpenChange={onOpenChange} today={TODAY} locale="en-US" weekStartsOn={1} />)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

    const uncontrolled = render(<DatePicker defaultOpen today={TODAY} locale="en-US" weekStartsOn={1} />)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())
    expect(uncontrolled.container.querySelector('[data-slot="popover"]')).toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
  })

  it('associates the Field label and merges description and error state', async () => {
    stubMatchMedia(false)
    const { container, getByText } = render(
      <Field label="Birthday" description="Shown on your profile" error="Required">
        <DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />
      </Field>,
    )
    const trigger = triggerOf(container)
    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.htmlFor).toBe(trigger.id)
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    const describedBy = trigger.getAttribute('aria-describedby') as string
    expect(describedBy).toContain(container.querySelector('[data-slot="field-description"]')!.id)
    expect(describedBy).toContain(container.querySelector('[data-slot="field-error"]')!.id)

    fireEvent.click(getByText('Birthday'))
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
  })

  it('acquires the host back button while open and releases it on close', async () => {
    stubMatchMedia(false)
    const release = vi.fn()
    const acquire = vi.fn((_config: { onClick: () => void }) => ({ update: vi.fn(), release }))
    const controls = { backButton: { acquire } } as unknown as Controls
    const { container } = render(
      <ControlsContext value={controls}>
        <DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />
      </ControlsContext>,
    )
    expect(acquire).not.toHaveBeenCalled()
    fireEvent.click(triggerOf(container))
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    await waitFor(() => expect(acquire).toHaveBeenCalledTimes(1))
    const config = acquire.mock.calls[0]![0]
    config.onClick()
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(release).toHaveBeenCalledTimes(1))
  })

  it('falls back to the Sheet when matchMedia is unavailable', async () => {
    vi.stubGlobal('matchMedia', undefined)
    const { container } = render(<DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />)
    fireEvent.click(triggerOf(container))
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).not.toBeNull())
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
  })

  it('renders before and after adornments in a stable field wrapper', () => {
    const view = render(
      <DatePicker
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
        before={<span aria-hidden="true">cal</span>}
        after={<span aria-hidden="true">chev</span>}
      />,
    )
    const wrapper = view.container.querySelector('[data-slot="date-picker-field"]') as HTMLElement
    expect(wrapper).not.toBeNull()
    expect(wrapper.querySelector('[data-slot="date-picker-before"]')).toHaveTextContent('cal')
    expect(wrapper.querySelector('[data-slot="date-picker-after"]')).toHaveTextContent('chev')
    // The trigger stays the field root and gains the adornment padding.
    const trigger = triggerOf(view.container)
    expect(wrapper.contains(trigger)).toBe(true)
    expect(trigger.className).toContain('ps-[calc(')
    expect(trigger.className).toContain('pe-[calc(')
    // The adornment spans sit over the trigger padding, adding no border.
    expect(
      wrapper
        .querySelector('[data-slot="date-picker-before"]')!
        .className.split(/\s+/)
        .some((cls) => cls.includes('border')),
    ).toBe(false)

    // Toggling the icons keeps the wrapper and the trigger DOM node mounted,
    // so trigger focus and identity survive decoration changes.
    const triggerNode = triggerOf(view.container)
    view.rerender(<DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />)
    expect(view.container.querySelector('[data-slot="date-picker-field"]')).toBe(wrapper)
    expect(triggerOf(view.container)).toBe(triggerNode)
    expect(view.container.querySelector('[data-slot="date-picker-before"]')).toBeNull()
    expect(view.container.querySelector('[data-slot="date-picker-after"]')).toBeNull()
    expect(triggerNode.className).not.toContain('ps-[calc(')
  })

  it('mounts no calendar grid or overlay while closed, with or without icons', () => {
    const { container } = render(
      <DatePicker
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
        before={<span aria-hidden="true">cal</span>}
        after={<span aria-hidden="true">chev</span>}
      />,
    )
    expect(container.querySelector('[data-slot="calendar"]')).toBeNull()
    expect(document.querySelector('[data-slot="calendar-grid"]')).toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()

    const plain = render(<DatePicker today={TODAY} />)
    expect(plain.container.querySelector('[data-slot="calendar"]')).toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
  })

  it('opens the Sheet, commits and returns focus with icons present', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const { container } = render(
      <DatePicker
        onValueChange={onValueChange}
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
        before={<span aria-hidden="true">cal</span>}
        after={<span aria-hidden="true">chev</span>}
      />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const sheet = document.querySelector('[data-slot="sheet"]') as HTMLElement | null
      expect(sheet).not.toBeNull()
      return sheet as HTMLElement
    })
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    fireEvent.click(dayIn(dialog, '2026-11-15'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dayKey(onValueChange.mock.calls[0]![0] as Date)).toBe('2026-11-15')
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(trigger).toHaveTextContent(medium(new Date(2026, 11, 15)))
  })

  it('opens the Popover with icons present and keeps the trigger ARIA links', async () => {
    stubMatchMedia(true)
    const { container } = render(
      <DatePicker
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
        before={<span aria-hidden="true">cal</span>}
        after={<span aria-hidden="true">chev</span>}
      />,
    )
    const trigger = triggerOf(container)
    fireEvent.click(trigger)
    const dialog = await waitFor(() => {
      const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
      expect(popover).not.toBeNull()
      return popover as HTMLElement
    })
    expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(TODAY))))
  })
})

describe('DatePicker pins and day types', () => {
  /** The first date of December 2026 falling on the given weekday. */
  function dayOn(weekday: number): Date {
    const date = new Date(2026, 11, 1)
    while (date.getDay() !== weekday) date.setDate(date.getDate() + 1)
    return date
  }

  it('forwards pins and day types into the overlay calendar', async () => {
    stubMatchMedia(true)
    const saturday = dayOn(6)
    const { container } = render(
      <DatePicker
        defaultValue={SELECTED}
        today={TODAY}
        locale="en-US"
        weekStartsOn={1}
        pins={[TODAY, { date: saturday, type: 'holiday' }]}
        pinTypes={{ holiday: { color: 'rgb(1, 2, 3)' } }}
        dayType={(date) => (date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined)}
        dayTypes={{ weekend: { color: 'rgb(4, 5, 6)', background: 'rgb(7, 8, 9)' } }}
      />,
    )
    fireEvent.click(triggerOf(container))
    const dialog = await waitFor(() => {
      const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
      expect(popover).not.toBeNull()
      return popover as HTMLElement
    })
    // The pinned day renders the dot with its typed color inside the indicator.
    const pinned = dayIn(dialog, dayKey(saturday))
    expect(pinned).toHaveAttribute('data-pinned', 'true')
    const pinDot = pinned.querySelector<HTMLElement>('[data-slot="calendar-pin"] [data-slot="badge"]')
    expect(pinDot).not.toBeNull()
    expect(pinDot!.style.backgroundColor).toBe('rgb(1, 2, 3)')
    // The typed weekend colors land on the indicator.
    const typed = dayIn(dialog, dayKey(dayOn(0)))
    expect(typed).toHaveAttribute('data-day-type', 'weekend')
    const indicator = typed.querySelector<HTMLElement>('[data-slot="calendar-day-indicator"]')
    expect(indicator).not.toBeNull()
    expect(indicator!.style.color).toBe('rgb(4, 5, 6)')
    expect(indicator!.style.backgroundColor).toBe('rgb(7, 8, 9)')
  })
})

describe('DatePicker live today', () => {
  it('marks the real current day in the overlay calendar when today is omitted', async () => {
    stubMatchMedia(true)
    try {
      const now = new Date()
      const { container } = render(<DatePicker locale="en-US" weekStartsOn={1} />)
      fireEvent.click(triggerOf(container))
      const dialog = await waitFor(() => {
        const popover = document.querySelector('[data-slot="popover"]') as HTMLElement | null
        expect(popover).not.toBeNull()
        return popover as HTMLElement
      })
      const today = dayIn(dialog, dayKey(now))
      expect(today).toHaveAttribute('data-today', 'true')
      expect(today).toHaveAttribute('aria-current', 'date')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
