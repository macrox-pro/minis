import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { dayKey } from '../../lib/calendar-date'
import { renderWithHostBack } from '../../testing/host-back'
import { stubMatchMedia } from '../../testing/media'
import { DatePicker } from './date-picker'
import { Field } from './field'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 14)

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

async function showDialog(slot: 'sheet' | 'popover', name?: string): Promise<HTMLElement> {
  const dialog = await screen.findByRole('dialog', name ? { name } : undefined)
  await act(async () => {})
  expect(dialog).toHaveAttribute('data-slot', slot)
  return dialog
}

async function openPicker(container: HTMLElement, slot: 'sheet' | 'popover', name?: string): Promise<HTMLElement> {
  fireEvent.click(triggerOf(container))
  return showDialog(slot, name)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DatePicker', () => {
  it('forwards motion to both responsive portal branches', async () => {
    const media = stubMatchMedia({ md: true })
    const wide = render(<DatePicker defaultOpen today={TODAY} motion={{ enter: 0, exit: 440 }} aria-label="Date" />)
    const popover = await showDialog('popover')
    expect(popover.style.getPropertyValue('--minis-float-in-duration')).toBe('0ms')
    expect(popover.style.getPropertyValue('--minis-float-out-duration')).toBe('440ms')
    wide.unmount()

    media.set({ md: false })
    render(<DatePicker defaultOpen today={TODAY} motion={{ enter: 80, exit: 320 }} aria-label="Date" />)
    const sheet = await showDialog('sheet')
    const backdrop = document.querySelector<HTMLElement>('[data-slot="sheet-backdrop"]')
    expect(backdrop).not.toBeNull()
    expect(backdrop!.style.getPropertyValue('--minis-backdrop-in-duration')).toBe('80ms')
    expect(backdrop!.style.getPropertyValue('--minis-sheet-out-duration')).toBe('320ms')
    expect(sheet.style.getPropertyValue('--minis-sheet-out-duration')).toBe('320ms')
  })

  describe('selection and overlay', () => {
    it('shows the default placeholder or the formatted selected date by locale', () => {
      const { container: empty } = render(<DatePicker today={TODAY} />)
      expect(triggerOf(empty)).toHaveTextContent('Select date')

      const { container } = render(<DatePicker defaultValue={SELECTED} locale="ru-RU" today={TODAY} />)
      const trigger = triggerOf(container)
      expect(trigger).toHaveTextContent(medium(SELECTED, 'ru-RU'))
      expect(trigger).not.toHaveAttribute('data-placeholder')
    })

    it('renders a disabled trigger that does not open', async () => {
      const { container } = render(<DatePicker disabled today={TODAY} />)
      const trigger = triggerOf(container)
      expect(trigger).toBeDisabled()
      fireEvent.click(trigger)
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    })

    it('opens a bottom Sheet below md or without matchMedia and wires ARIA links', async () => {
      stubMatchMedia({ md: false, reducedMotion: true })
      const onOpenChange = vi.fn()
      const view = render(<DatePicker onOpenChange={onOpenChange} today={TODAY} locale="en-US" weekStartsOn={1} />)
      const trigger = triggerOf(view.container)
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(trigger).not.toHaveAttribute('aria-controls')

      const dialog = await openPicker(view.container, 'sheet')
      expect(dialog).toHaveAttribute('role', 'dialog')
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(document.querySelector('[data-slot="sheet-title"]')).toHaveTextContent('Choose date')
      expect(document.querySelector('[data-slot="sheet-title"]')).toBeVisible()
      expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
      expect(trigger).toHaveAttribute('aria-expanded', 'true')
      expect(trigger).toHaveAttribute('aria-controls', dialog.id)
      expect(onOpenChange).toHaveBeenCalledWith(true)

      // Focus moves into the calendar on the tab-stop day (today without a selection).
      await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(TODAY))))
      view.unmount()

      vi.stubGlobal('matchMedia', undefined)
      const fallback = render(<DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />)
      const fallbackDialog = await openPicker(fallback.container, 'sheet')
      expect(fallbackDialog).toBeInTheDocument()
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
      fallback.unmount()
    })

    it('opens a Popover at or above md with custom placeholder and dialogTitle', async () => {
      stubMatchMedia({ md: true, reducedMotion: true })
      const placeholderView = render(
        <DatePicker placeholder="Pick a day" dialogTitle="Pickup day" today={TODAY} locale="en-US" weekStartsOn={1} />,
      )
      expect(triggerOf(placeholderView.container)).toHaveTextContent('Pick a day')
      placeholderView.unmount()

      const { container, getByRole } = render(
        <DatePicker
          defaultValue={SELECTED}
          placeholder="Pick a day"
          dialogTitle="Pickup day"
          previousMonthLabel="Earlier month"
          nextMonthLabel="Later month"
          today={TODAY}
          locale="en-US"
          weekStartsOn={1}
        />,
      )
      const trigger = triggerOf(container)
      const dialog = await openPicker(container, 'popover', 'Pickup day')
      expect(getByRole('dialog', { name: 'Pickup day' })).toBe(dialog)
      expect(dialog.querySelector('[data-slot="calendar"]')).not.toBeNull()
      expect(dialog.querySelector('[aria-label="Earlier month"]')).toBeInTheDocument()
      expect(dialog.querySelector('[aria-label="Later month"]')).toBeInTheDocument()
      expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
      expect(trigger).toHaveAttribute('aria-controls', dialog.id)
      await waitFor(() => expect(document.activeElement).toBe(dayIn(dialog, dayKey(SELECTED))))
    })

    it('commits a pressed day and returns focus, while a controlled value waits for the caller', async () => {
      stubMatchMedia({ md: false, reducedMotion: true })
      const onValueChange = vi.fn()
      const onOpenChange = vi.fn()
      const view = render(
        <DatePicker
          onValueChange={onValueChange}
          onOpenChange={onOpenChange}
          today={TODAY}
          locale="en-US"
          weekStartsOn={1}
        />,
      )
      const trigger = triggerOf(view.container)
      const dialog = await openPicker(view.container, 'sheet')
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
      view.unmount()

      stubMatchMedia({ md: true, reducedMotion: true })
      const controlledChange = vi.fn()
      const controlled = render(
        <DatePicker value={SELECTED} onValueChange={controlledChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
      )
      const controlledTrigger = triggerOf(controlled.container)
      const popover = await openPicker(controlled.container, 'popover')
      fireEvent.click(dayIn(popover, '2026-11-18'))
      expect(dayKey(controlledChange.mock.calls[0]![0] as Date)).toBe('2026-11-18')
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      // Controlled: the trigger still shows the caller's value.
      expect(controlledTrigger).toHaveTextContent(medium(SELECTED))
      controlled.rerender(
        <DatePicker
          value={new Date(2026, 11, 18)}
          onValueChange={controlledChange}
          today={TODAY}
          locale="en-US"
          weekStartsOn={1}
        />,
      )
      expect(controlledTrigger).toHaveTextContent(medium(new Date(2026, 11, 18)))
    })

    it('closes the Sheet on Escape, a trigger click and a backdrop press without committing', async () => {
      stubMatchMedia({ md: false, reducedMotion: true })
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
      await openPicker(container, 'sheet')
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
      await waitFor(() => expect(document.activeElement).toBe(trigger))

      await openPicker(container, 'sheet')
      fireEvent.click(trigger)
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()

      await openPicker(container, 'sheet')
      fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('closes the Popover on Escape and on an outside press without committing', async () => {
      stubMatchMedia({ md: true, reducedMotion: true })
      const onValueChange = vi.fn()
      const { container } = render(
        <DatePicker onValueChange={onValueChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
      )
      await openPicker(container, 'popover')
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()

      await openPicker(container, 'popover')
      fireEvent.pointerDown(document.body)
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('cancels opening when the caller onClick calls preventDefault', async () => {
      stubMatchMedia({ md: false, reducedMotion: true })
      const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
      const { container } = render(<DatePicker onClick={onClick} today={TODAY} locale="en-US" weekStartsOn={1} />)
      fireEvent.click(triggerOf(container))
      expect(onClick).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())

      stubMatchMedia({ md: true, reducedMotion: true })
      const wide = render(
        <DatePicker onClick={(event) => event.preventDefault()} today={TODAY} locale="en-US" weekStartsOn={1} />,
      )
      fireEvent.click(triggerOf(wide.container))
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    })

    it('supports controlled and uncontrolled open state', async () => {
      stubMatchMedia({ md: true, reducedMotion: true })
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
      await showDialog('popover')
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
      // Controlled and still open: Escape does not close until the caller updates `open`.
      expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
      view.rerender(
        <DatePicker open={false} onOpenChange={onOpenChange} today={TODAY} locale="en-US" weekStartsOn={1} />,
      )
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

      const uncontrolled = render(<DatePicker defaultOpen today={TODAY} locale="en-US" weekStartsOn={1} />)
      await showDialog('popover')
      expect(uncontrolled.container.querySelector('[data-slot="popover"]')).toBeNull()
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    })

    it('associates the Field label and merges description and error state', async () => {
      stubMatchMedia({ md: false, reducedMotion: true })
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
      await showDialog('sheet')
    })

    it('acquires host Back once per logical overlay at narrow Sheet and wide Popover widths', async () => {
      for (const wide of [false, true]) {
        stubMatchMedia({ md: wide, reducedMotion: true })
        const { view, counts, connect } = renderWithHostBack(
          <DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />,
        )
        await connect()
        const slot = wide ? 'popover' : 'sheet'
        const selector = `[data-slot="${slot}"]`
        await openPicker(view.container, slot)
        expect(counts.acquisitions).toBe(1)

        fireEvent.click(await screen.findByTestId('host-back'))
        await waitFor(() => expect(document.querySelector(selector)).toBeNull())
        expect(counts.releases).toBe(1)
        view.unmount()
      }
    })

    it('keeps a stable field wrapper across adornment changes', () => {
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
      // The trigger stays the field root.
      const trigger = triggerOf(view.container)
      expect(wrapper.contains(trigger)).toBe(true)
      trigger.focus()

      // Toggling the icons keeps the wrapper and the trigger DOM node mounted,
      // so trigger focus and identity survive decoration changes.
      const triggerNode = triggerOf(view.container)
      view.rerender(<DatePicker today={TODAY} locale="en-US" weekStartsOn={1} />)
      expect(view.container.querySelector('[data-slot="date-picker-field"]')).toBe(wrapper)
      expect(triggerOf(view.container)).toBe(triggerNode)
      expect(triggerNode).toHaveFocus()
      expect(view.container.querySelector('[data-slot="date-picker-before"]')).toBeNull()
      expect(view.container.querySelector('[data-slot="date-picker-after"]')).toBeNull()
    })

    it('forwards pins and day types into the overlay calendar', async () => {
      stubMatchMedia({ md: true, reducedMotion: true })
      const saturday = new Date(2026, 11, 5)
      const sunday = new Date(2026, 11, 6)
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
      const dialog = await openPicker(container, 'popover')
      // The pinned day renders the dot with its typed color inside the indicator.
      const pinned = dayIn(dialog, dayKey(saturday))
      expect(pinned).toHaveAttribute('data-pinned', 'true')
      const pinDot = pinned.querySelector<HTMLElement>('[data-slot="calendar-pin"] [data-slot="badge"]')
      expect(pinDot).not.toBeNull()
      expect(pinDot!.style.backgroundColor).toBe('rgb(1, 2, 3)')
      // The typed weekend colors land on the indicator.
      const typed = dayIn(dialog, dayKey(sunday))
      expect(typed).toHaveAttribute('data-day-type', 'weekend')
      const indicator = typed.querySelector<HTMLElement>('[data-slot="calendar-day-indicator"]')
      expect(indicator).not.toBeNull()
      expect(indicator!.style.color).toBe('rgb(4, 5, 6)')
      expect(indicator!.style.backgroundColor).toBe('rgb(7, 8, 9)')
    })
  })

  describe('live today', () => {
    it('marks the real current day in the overlay calendar when today is omitted', async () => {
      stubMatchMedia({ md: true, reducedMotion: true })
      const now = new Date()
      const { container } = render(<DatePicker locale="en-US" weekStartsOn={1} />)
      const dialog = await openPicker(container, 'popover')
      const today = dayIn(dialog, dayKey(now))
      expect(today).toHaveAttribute('data-today', 'true')
      expect(today).toHaveAttribute('aria-current', 'date')
    })
  })
})
