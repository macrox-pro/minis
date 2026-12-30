import { act, fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { SegmentedControl, segmentedControlVariants } from './segmented-control'

const items = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]

describe('SegmentedControl', () => {
  it('renders the root div with data-slot, className, and children without items', () => {
    const { container } = render(
      <SegmentedControl className="text-muted-foreground">
        <span>One</span>
      </SegmentedControl>,
    )
    const el = container.firstElementChild as HTMLDivElement

    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('role', 'radiogroup')
    expect(el).toHaveAttribute('data-slot', 'segmented-control')
    expect(el).toHaveTextContent('One')
    expect(el.className).toBe(segmentedControlVariants({ className: 'text-muted-foreground' }))
  })

  it('renders one radio per item sharing name', () => {
    const { getAllByRole } = render(<SegmentedControl items={items} name="period" defaultValue="day" />)
    const radios = getAllByRole('radio') as HTMLInputElement[]

    expect(radios).toHaveLength(2)
    for (const radio of radios) {
      expect(radio).toHaveAttribute('type', 'radio')
      expect(radio).toHaveAttribute('name', 'period')
      expect(radio).toHaveAttribute('data-slot', 'segmented-control-input')
      expect(radio.closest('label')).toHaveAttribute('data-slot', 'segmented-control-item')
    }
    expect(radios[0]).toBeChecked()
    expect(radios[1]).not.toBeChecked()
  })

  it('puts ref and id on the first radio', () => {
    const ref = createRef<HTMLInputElement>()
    const { getAllByRole } = render(<SegmentedControl items={items} ref={ref} id="period" name="period" />)
    const radios = getAllByRole('radio') as HTMLInputElement[]

    expect(ref.current).toBe(radios[0])
    expect(radios[0]).toHaveAttribute('id', 'period')
  })

  it('renders an aria-hidden indicator behind the selected segment and moves it in LTR and RTL', () => {
    const view = render(<SegmentedControl items={items} name="period" defaultValue="day" />)
    const root = view.container.querySelector('[data-slot="segmented-control"]') as HTMLElement
    const indicator = view.container.querySelector('[data-slot="segmented-control-indicator"]') as HTMLElement
    expect(indicator).not.toBeNull()
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(indicator.className).toContain('pointer-events-none')
    expect(indicator.className).toContain('minis-motion-indicator')
    expect(indicator.className).toContain('bg-background')
    const labels = [...view.container.querySelectorAll('[data-slot="segmented-control-item"]')] as HTMLElement[]
    expect(labels[0]?.className).not.toContain('bg-background')
    expect(labels[0]).toHaveClass('relative', 'z-10')
    expect(root.firstElementChild).toBe(indicator)

    root.getBoundingClientRect = () => new DOMRect(0, 0, 240, 40)
    labels[0]!.getBoundingClientRect = () => new DOMRect(4, 4, 70, 32)
    labels[1]!.getBoundingClientRect = () => new DOMRect(82, 4, 80, 32)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(indicator.style.width).toBe('70px')
    expect(indicator.style.height).toBe('32px')
    expect(indicator.style.transform).toContain('4px')

    fireEvent.click(view.getByRole('radio', { name: 'Week' }))
    expect(indicator.style.width).toBe('80px')
    expect(indicator.style.transform).toContain('82px')
    view.unmount()

    const rtl = render(<SegmentedControl dir="rtl" items={items} name="period" defaultValue="week" />)
    const rtlRoot = rtl.container.querySelector('[data-slot="segmented-control"]') as HTMLElement
    const rtlIndicator = rtl.container.querySelector('[data-slot="segmented-control-indicator"]') as HTMLElement
    const rtlLabels = [...rtl.container.querySelectorAll('[data-slot="segmented-control-item"]')] as HTMLElement[]
    rtlRoot.getBoundingClientRect = () => new DOMRect(0, 0, 240, 40)
    rtlLabels[1]!.getBoundingClientRect = () => new DOMRect(120, 4, 80, 32)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(rtlIndicator.style.transform).toContain('-40px')
  })

  it('selects a segment', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(<SegmentedControl items={items} defaultValue="day" onValueChange={onValueChange} />)

    fireEvent.click(getByRole('radio', { name: 'Week' }))

    expect(getByRole('radio', { name: 'Week' })).toBeChecked()
    expect(onValueChange).toHaveBeenCalledWith('week')
  })

  it('renders an item icon', () => {
    const { getByRole } = render(
      <SegmentedControl defaultValue="day" items={[{ value: 'day', label: 'Day', icon: 'Sun' }]} />,
    )
    const label = getByRole('radio', { name: /Day/ }).closest('label') as HTMLLabelElement
    expect(label.querySelector('[data-slot="segmented-control-icon"]')).toHaveTextContent('Sun')
  })

  it('moves selection and focus with arrow keys', () => {
    const onValueChange = vi.fn()
    const { container, getAllByRole } = render(
      <SegmentedControl items={items} name="period" defaultValue="day" onValueChange={onValueChange} />,
    )
    const root = container.querySelector('[data-slot="segmented-control"]') as HTMLElement
    const radios = getAllByRole('radio') as HTMLInputElement[]

    fireEvent.keyDown(root, { key: 'ArrowRight' })

    expect(onValueChange).toHaveBeenCalledWith('week')
    expect(radios[1]).toBeChecked()
    expect(radios[1]).toHaveFocus()

    fireEvent.keyDown(root, { key: 'ArrowLeft' })

    expect(onValueChange).toHaveBeenLastCalledWith('day')
    expect(radios[0]).toHaveFocus()
  })

  it('checks the first enabled segment by default', () => {
    const onValueChange = vi.fn()
    const disabledFirst = [
      { value: 'a', label: 'A', disabled: true },
      { value: 'b', label: 'B' },
      { value: 'c', label: 'C' },
    ]
    const { getAllByRole } = render(
      <SegmentedControl items={disabledFirst} name="period" onValueChange={onValueChange} />,
    )
    const radios = getAllByRole('radio') as HTMLInputElement[]

    expect(radios[0]).not.toBeChecked()
    expect(radios[1]).toBeChecked()
    expect(radios[2]).not.toBeChecked()
    expect(radios[0]).not.toHaveAttribute('tabindex')
    expect(radios[1]).not.toHaveAttribute('tabindex')
    expect(radios[2]).not.toHaveAttribute('tabindex')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps the owner value and moves the tab stop to the first enabled radio', () => {
    const disabledFirst = [
      { value: 'a', label: 'A', disabled: true },
      { value: 'b', label: 'B' },
      { value: 'c', label: 'C' },
    ]
    const { getAllByRole } = render(<SegmentedControl items={disabledFirst} name="period" value="a" />)
    const radios = getAllByRole('radio') as HTMLInputElement[]

    expect(radios[0]).toBeChecked()
    expect(radios[1]).not.toBeChecked()
    expect(radios[0]).toHaveAttribute('tabindex', '-1')
    expect(radios[1]).toHaveAttribute('tabindex', '0')
    expect(radios[2]).toHaveAttribute('tabindex', '-1')
  })

  it('moves a callback ref only when the first radio changes and cleans up each attachment', () => {
    const cleanup = vi.fn()
    const ref = vi.fn(() => cleanup)
    const { getByLabelText, rerender, unmount } = render(<SegmentedControl items={items} ref={ref} />)
    const day = getByLabelText('Day')
    const week = getByLabelText('Week')
    fireEvent.click(week)
    expect(ref).toHaveBeenCalledExactlyOnceWith(day)
    rerender(<SegmentedControl items={items.toReversed()} ref={ref} />)
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(ref).toHaveBeenLastCalledWith(week)
    fireEvent.keyDown(week, { key: 'ArrowDown' })
    expect(day).toHaveFocus()
    fireEvent.keyDown(day, { key: 'ArrowUp' })
    expect(week).toHaveFocus()
    unmount()
    expect(cleanup).toHaveBeenCalledTimes(2)
  })
})
