import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Field } from './field'
import { TimePicker } from './time-picker'
import type { TimePickerProps } from './time-picker'

function rootOf(container: HTMLElement): HTMLElement {
  const root = container.querySelector<HTMLElement>('[data-slot="time-picker"]')
  expect(root, 'time-picker root should render').not.toBeNull()
  return root as HTMLElement
}

function columnOf(container: HTMLElement, column: 'hours' | 'minutes'): HTMLElement {
  const columns = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="time-picker-column"]'))
  const match = columns.find((item) => item.dataset.column === column)
  expect(match, `${column} column should render`).not.toBeNull()
  return match as HTMLElement
}

function scrollerOf(container: HTMLElement, column: 'hours' | 'minutes'): HTMLDivElement {
  const scroller = columnOf(container, column).querySelector<HTMLDivElement>('[role="listbox"]')
  expect(scroller, `${column} listbox should render`).not.toBeNull()
  return scroller as HTMLDivElement
}

function optionOf(container: HTMLElement, column: 'hours' | 'minutes', value: string): HTMLButtonElement {
  const option = container.querySelector<HTMLButtonElement>(
    `[data-slot="time-picker-option"][data-column="${column}"][data-value="${value}"]`,
  )
  expect(option, `${column} option ${value} should render`).not.toBeNull()
  return option as HTMLButtonElement
}

function optionsOf(container: HTMLElement, column: 'hours' | 'minutes'): HTMLButtonElement[] {
  return Array.from(
    container.querySelectorAll<HTMLButtonElement>(`[data-slot="time-picker-option"][data-column="${column}"]`),
  )
}

function mockGeometry(scroller: HTMLDivElement) {
  Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 144 })
  const scrollTo = vi.fn((options: ScrollToOptions) => {
    scroller.scrollTop = options.top ?? 0
  })
  Object.defineProperty(scroller, 'scrollTo', { configurable: true, value: scrollTo })
  return scrollTo
}

function stubPointerCapture(scroller: HTMLDivElement) {
  const captured = new Set<number>()
  const set = vi.fn((id: number) => {
    captured.add(id)
  })
  const release = vi.fn((id: number) => {
    captured.delete(id)
  })
  const has = vi.fn((id: number) => captured.has(id))
  Object.defineProperty(scroller, 'setPointerCapture', { configurable: true, value: set })
  Object.defineProperty(scroller, 'hasPointerCapture', { configurable: true, value: has })
  Object.defineProperty(scroller, 'releasePointerCapture', { configurable: true, value: release })
  return { set, release }
}

function renderPicker(props: TimePickerProps = {}) {
  const view = render(<TimePicker aria-label="Time" {...props} />)
  return { view, root: rootOf(view.container) }
}

const scrollEndDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onscrollend')

function dispatchScrollEnd(scroller: HTMLElement) {
  fireEvent(scroller, new Event('scrollend'))
}

afterEach(() => {
  if (scrollEndDescriptor) Object.defineProperty(HTMLElement.prototype, 'onscrollend', scrollEndDescriptor)
  else Reflect.deleteProperty(HTMLElement.prototype, 'onscrollend')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('TimePicker', () => {
  it('accepts per-column accessible labels', () => {
    const { view } = renderPicker({ hoursLabel: 'Hour choices', minutesLabel: 'Minute choices' })

    expect(view.getByRole('listbox', { name: 'Hour choices' })).toBeInTheDocument()
    expect(view.getByRole('listbox', { name: 'Minute choices' })).toBeInTheDocument()
  })

  it('keeps a bounded DOM for every minuteStep and exposes accessible wheel slots', () => {
    const ref = createRef<HTMLDivElement>()
    const { view, root } = renderPicker({ ref, id: 'pickup' })
    expect(ref.current).toBe(root)
    expect(root).toHaveAttribute('id', 'pickup')
    const hours = columnOf(view.container, 'hours')
    const minutes = columnOf(view.container, 'minutes')
    expect(hours.querySelector('[role="listbox"]')).toHaveAttribute('aria-label', 'Hours')
    expect(minutes.querySelector('[role="listbox"]')).toHaveAttribute('aria-label', 'Minutes')
    expect(hours.querySelector('[role="listbox"]')).toHaveAttribute('aria-orientation', 'vertical')
    const spacers = hours.querySelectorAll('[data-slot="time-picker-spacer"]')
    expect(spacers).toHaveLength(2)
    for (const spacer of spacers) expect(spacer).toHaveAttribute('aria-hidden', 'true')
    expect(optionsOf(view.container, 'hours')).toHaveLength(24)
    expect(optionsOf(view.container, 'minutes')).toHaveLength(60)
    expect(optionsOf(view.container, 'hours')[0]).toHaveAttribute('tabindex', '0')
    expect(optionsOf(view.container, 'hours')[1]).toHaveAttribute('tabindex', '-1')
    expect(view.container.querySelectorAll('[data-slot="time-picker-option"]').length).toBeLessThanOrEqual(84)
    view.unmount()

    const step15 = renderPicker({ defaultValue: '09:07', minuteStep: 15 })
    expect(optionsOf(step15.view.container, 'hours')).toHaveLength(24)
    expect(optionsOf(step15.view.container, 'minutes').map((option) => option.textContent)).toEqual([
      '00',
      '07',
      '15',
      '30',
      '45',
    ])
    expect(optionOf(step15.view.container, 'hours', '09')).toHaveAttribute('aria-selected', 'true')
    expect(optionOf(step15.view.container, 'minutes', '07')).toHaveAttribute('aria-selected', 'true')
    expect(step15.view.container.querySelectorAll('[data-slot="time-picker-option"]').length).toBe(29)
    // Initial mount centers the selected rows (index * 48px) without animation.
    expect(scrollerOf(step15.view.container, 'hours').scrollTop).toBe(9 * 48)
    expect(scrollerOf(step15.view.container, 'minutes').scrollTop).toBe(1 * 48)
    step15.view.unmount()

    const step60 = renderPicker({ minuteStep: 60 })
    expect(optionsOf(step60.view.container, 'minutes').map((option) => option.textContent)).toEqual(['00'])
  })

  it('shows the muted 00 placeholder with no selected option until the first interaction', () => {
    const onValueChange = vi.fn()
    const { view } = renderPicker({ onValueChange })
    for (const option of view.container.querySelectorAll<HTMLButtonElement>('[data-slot="time-picker-option"]')) {
      expect(option).toHaveAttribute('aria-selected', 'false')
    }
    const hour00 = optionOf(view.container, 'hours', '00')
    const minute00 = optionOf(view.container, 'minutes', '00')
    expect(hour00).toHaveAttribute('data-placeholder', 'true')
    expect(minute00).toHaveAttribute('data-placeholder', 'true')
    expect(hour00).toHaveClass('text-muted-foreground')
    expect(hour00).not.toHaveClass('text-foreground')
    expect(document.activeElement).not.toBe(hour00)

    fireEvent.click(minute00)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith('00:00')
    expect(optionOf(view.container, 'hours', '00')).toHaveAttribute('aria-selected', 'true')
    expect(optionOf(view.container, 'minutes', '00')).toHaveAttribute('aria-selected', 'true')
    expect(optionOf(view.container, 'hours', '00')).not.toHaveAttribute('data-placeholder')

    // Re-selecting the same value never emits a duplicate callback.
    fireEvent.click(optionOf(view.container, 'minutes', '00'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('commits after synthetic mouse pointer events without capturing and follows the controlled value on rerender', () => {
    const onValueChange = vi.fn()
    const { view } = renderPicker({ value: '09:30', onValueChange })
    expect(optionOf(view.container, 'hours', '09')).toHaveAttribute('aria-selected', 'true')
    expect(optionOf(view.container, 'minutes', '30')).toHaveAttribute('aria-selected', 'true')
    const hourScroller = scrollerOf(view.container, 'hours')
    mockGeometry(hourScroller)
    const capture = stubPointerCapture(hourScroller)

    // Browsers retarget the click to a capturing element: a pointerdown must
    // not capture, so the press lands as an option click and commits.
    const nextHour = optionOf(view.container, 'hours', '10')
    fireEvent.pointerDown(nextHour, { pointerType: 'mouse', button: 0, pointerId: 1, clientY: 100 })
    fireEvent.pointerUp(nextHour, { pointerType: 'mouse', pointerId: 1, clientY: 100 })
    expect(capture.set).not.toHaveBeenCalled()
    fireEvent.click(nextHour)
    expect(onValueChange).toHaveBeenLastCalledWith('10:30')
    // Controlled: the UI does not move until the caller updates `value`.
    expect(optionOf(view.container, 'hours', '09')).toHaveAttribute('aria-selected', 'true')

    view.rerender(<TimePicker aria-label="Time" value="10:30" onValueChange={onValueChange} />)
    expect(optionOf(view.container, 'hours', '10')).toHaveAttribute('aria-selected', 'true')
    expect(optionOf(view.container, 'minutes', '30')).toHaveAttribute('aria-selected', 'true')
    expect(scrollerOf(view.container, 'hours').scrollTop).toBe(10 * 48)

    const controlledNull = renderPicker({ value: null, onValueChange })
    fireEvent.click(optionOf(controlledNull.view.container, 'minutes', '15'))
    expect(onValueChange).toHaveBeenLastCalledWith('00:15')
    expect(optionOf(controlledNull.view.container, 'minutes', '15')).toHaveAttribute('aria-selected', 'false')
  })

  it('moves, centers and commits with Arrow/Home/End/PageUp/PageDown, Enter and Space', () => {
    const onValueChange = vi.fn()
    const { view } = renderPicker({ onValueChange })
    const hourScroller = scrollerOf(view.container, 'hours')
    const scrollTo = mockGeometry(hourScroller)
    const hour00 = optionOf(view.container, 'hours', '00')
    hour00.focus()

    fireEvent.keyDown(hour00, { key: 'ArrowDown' })
    expect(onValueChange).toHaveBeenLastCalledWith('01:00')
    expect(document.activeElement).toBe(optionOf(view.container, 'hours', '01'))
    expect(optionOf(view.container, 'hours', '01')).toHaveAttribute('tabindex', '0')
    expect(optionOf(view.container, 'hours', '01')).toHaveAttribute('aria-selected', 'true')
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 48, behavior: 'smooth' })
    // The programmatic centering scrollend never commits a second time.
    fireEvent.scroll(hourScroller)
    dispatchScrollEnd(hourScroller)
    expect(onValueChange).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'PageDown' })
    expect(onValueChange).toHaveBeenLastCalledWith('06:00')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'PageUp' })
    expect(onValueChange).toHaveBeenLastCalledWith('01:00')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' })
    expect(onValueChange).toHaveBeenLastCalledWith('23:00')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Home' })
    expect(onValueChange).toHaveBeenLastCalledWith('00:00')

    onValueChange.mockClear()
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' })
    expect(onValueChange).not.toHaveBeenCalled()

    // The focused option is already committed: Enter/Space emit nothing new.
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Enter' })
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: ' ' })
    expect(onValueChange).not.toHaveBeenCalled()

    // On an uncommitted focused option (placeholder path) Enter commits it.
    const freshChange = vi.fn()
    const fresh = renderPicker({ onValueChange: freshChange })
    const minute00 = optionOf(fresh.view.container, 'minutes', '00')
    minute00.focus()
    fireEvent.keyDown(minute00, { key: 'Enter' })
    expect(freshChange).toHaveBeenLastCalledWith('00:00')
  })

  it('commits once on native scrollend after scroll frames settle on the centered option', () => {
    vi.useFakeTimers()
    const onValueChange = vi.fn()
    const { view } = renderPicker({ onValueChange })
    const hourScroller = scrollerOf(view.container, 'hours')
    const minuteScroller = scrollerOf(view.container, 'minutes')
    mockGeometry(hourScroller)
    mockGeometry(minuteScroller)

    fireEvent.wheel(hourScroller)
    hourScroller.scrollTop = 5 * 48
    fireEvent.scroll(hourScroller)
    hourScroller.scrollTop = 6 * 48
    fireEvent.scroll(hourScroller)
    // No trailing timer is scheduled while the native scroll is in flight.
    expect(vi.getTimerCount()).toBe(0)
    expect(onValueChange).not.toHaveBeenCalled()
    dispatchScrollEnd(hourScroller)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith('06:00')
    expect(optionOf(view.container, 'hours', '06')).toHaveAttribute('aria-selected', 'true')

    fireEvent.wheel(minuteScroller)
    minuteScroller.scrollTop = 30 * 48
    fireEvent.scroll(minuteScroller)
    dispatchScrollEnd(minuteScroller)
    expect(onValueChange).toHaveBeenLastCalledWith('06:30')
    expect(onValueChange).toHaveBeenCalledTimes(2)

    // Settling on the already committed minute emits nothing.
    fireEvent.wheel(minuteScroller)
    fireEvent.scroll(minuteScroller)
    dispatchScrollEnd(minuteScroller)
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('renders one stationary decorative band behind the centered row', () => {
    const { view } = renderPicker({ defaultValue: '09:30' })
    const root = rootOf(view.container)
    const bands = view.container.querySelectorAll('[data-slot="time-picker-band"]')
    expect(bands).toHaveLength(1)
    const band = bands[0]!
    expect(band).toHaveAttribute('aria-hidden', 'true')
    expect(band).toHaveClass('pointer-events-none')
    expect(band.parentElement).toBe(root)
    expect(band).toBe(root.firstElementChild)
    expect(band.querySelectorAll('button, [tabindex]')).toHaveLength(0)

    const selected = optionOf(view.container, 'hours', '09')
    expect(selected).toHaveAttribute('aria-selected', 'true')
    expect(selected).toHaveClass('text-foreground')
    expect(selected).not.toHaveClass('bg-primary')
    expect(optionOf(view.container, 'hours', '08')).toHaveClass('text-muted-foreground')
  })

  it('treats sub-threshold mouse movement as a click and settles a drag once', () => {
    vi.useFakeTimers()
    const onValueChange = vi.fn()
    const { view } = renderPicker({ onValueChange })
    const hourScroller = scrollerOf(view.container, 'hours')
    mockGeometry(hourScroller)
    // jsdom has no active pointer for native capture; the hook test owns
    // capture threshold/release assertions.
    stubPointerCapture(hourScroller)
    hourScroller.scrollTop = 0

    // Sub-threshold movement keeps the press a click: no scroll.
    const hour00 = optionOf(view.container, 'hours', '00')
    fireEvent.pointerDown(hour00, { pointerType: 'mouse', button: 0, pointerId: 1, clientY: 100 })
    fireEvent.pointerMove(hour00, { pointerType: 'mouse', pointerId: 1, clientY: 98 })
    expect(hourScroller.scrollTop).toBe(0)
    fireEvent.pointerUp(hour00, { pointerType: 'mouse', pointerId: 1, clientY: 98 })
    fireEvent.click(hour00)
    expect(onValueChange).toHaveBeenLastCalledWith('00:00')
    onValueChange.mockClear()

    fireEvent.pointerDown(hour00, { pointerType: 'mouse', button: 0, pointerId: 2, clientY: 100 })
    fireEvent.pointerMove(hourScroller, { pointerType: 'mouse', pointerId: 2, clientY: 52 })
    expect(hourScroller.scrollTop).toBe(48)
    // Browsers emit scroll when a drag writes scrollTop; jsdom needs the event.
    fireEvent.scroll(hourScroller)
    fireEvent.pointerUp(hourScroller, { pointerType: 'mouse', pointerId: 2, clientY: 52 })
    fireEvent.click(hour00)
    expect(onValueChange).not.toHaveBeenCalled()
    dispatchScrollEnd(hourScroller)
    expect(onValueChange).toHaveBeenLastCalledWith('01:00')
  })

  it('orders columns and shows the separator from the mask while committing canonically', () => {
    const reversed = renderPicker({ mask: 'mm-HH', onValueChange: vi.fn() })
    const columns = Array.from(
      reversed.view.container.querySelectorAll<HTMLElement>('[data-slot="time-picker-column"]'),
    )
    expect(columns.map((column) => column.dataset.column)).toEqual(['minutes', 'hours'])
    const separator = reversed.view.container.querySelector('[data-slot="time-picker-separator"]')
    expect(separator).not.toBeNull()
    expect(separator).toHaveAttribute('aria-hidden', 'true')
    expect(separator).toHaveTextContent('-')
    expect(optionOf(reversed.view.container, 'hours', '09').closest('[data-slot="time-picker-column"]')).toBe(
      columns[1],
    )
    reversed.view.unmount()

    const compact = renderPicker({ mask: 'HHmm' })
    expect(
      Array.from(compact.view.container.querySelectorAll<HTMLElement>('[data-slot="time-picker-column"]')).map(
        (column) => column.dataset.column,
      ),
    ).toEqual(['hours', 'minutes'])
    expect(compact.view.container.querySelector('[data-slot="time-picker-separator"]')).toBeNull()
    compact.view.unmount()

    const invalid = renderPicker({ mask: 'hh:mm' })
    expect(
      Array.from(invalid.view.container.querySelectorAll<HTMLElement>('[data-slot="time-picker-column"]')).map(
        (column) => column.dataset.column,
      ),
    ).toEqual(['hours', 'minutes'])
    expect(invalid.view.container.querySelector('[data-slot="time-picker-separator"]')).toHaveTextContent(':')
  })

  it('exposes the disabled contract and blocks option clicks', () => {
    const onValueChange = vi.fn()
    const { view, root } = renderPicker({ disabled: true, onValueChange })
    expect(root).toHaveAttribute('data-disabled', 'true')
    expect(scrollerOf(view.container, 'hours')).toHaveAttribute('aria-disabled', 'true')
    const hour00 = optionOf(view.container, 'hours', '00')
    expect(hour00).toBeDisabled()
    expect(hour00).toHaveAttribute('aria-disabled', 'true')
    expect(optionOf(view.container, 'minutes', '00')).toBeDisabled()

    fireEvent.click(hour00)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('jumps programmatic centering instantly under prefers-reduced-motion', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: () => undefined, removeEventListener: () => undefined })),
    )
    const onValueChange = vi.fn()
    const { view } = renderPicker({ defaultValue: '00:00', onValueChange })
    const scroller = scrollerOf(view.container, 'hours')
    const scrollTo = mockGeometry(scroller)
    fireEvent.click(optionOf(view.container, 'hours', '05'))
    expect(onValueChange).toHaveBeenLastCalledWith('05:00')
    expect(scrollTo).not.toHaveBeenCalled()
    expect(scroller.scrollTop).toBe(5 * 48)
  })

  it('takes its group name and description from Field', () => {
    const { root } = renderPicker()
    expect(root).toHaveAttribute('role', 'group')
    expect(root).toHaveAttribute('aria-label', 'Time')
    const labelled = render(
      <Field label="Start time" description="Pick a pickup time">
        <TimePicker />
      </Field>,
    )
    const fieldRoot = rootOf(labelled.container)
    expect(fieldRoot).toHaveAttribute('role', 'group')
    const labelId = fieldRoot.getAttribute('aria-labelledby')
    expect(labelId).toBeTruthy()
    expect(labelled.container.querySelector(`#${labelId}`)).not.toBeNull()
    const describedBy = fieldRoot.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(labelled.container.querySelector(`#${describedBy}`)).toHaveTextContent('Pick a pickup time')
  })
})
