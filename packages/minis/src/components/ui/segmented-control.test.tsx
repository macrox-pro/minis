import { fireEvent, render } from '@testing-library/react'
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
})
