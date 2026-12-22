import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { SegmentedControl, segmentedControlVariants } from './segmented-control'

const items = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]

describe('SegmentedControl', () => {
  it('renders div with data-slot segmented-control, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <SegmentedControl ref={ref} id="x" className="text-muted-foreground">
        One
      </SegmentedControl>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'segmented-control')
    expect(el).toHaveTextContent('One')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(segmentedControlVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('selects a segment', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(<SegmentedControl items={items} defaultValue="day" onValueChange={onValueChange} />)
    fireEvent.click(getByRole('radio', { name: 'Week' }))
    expect(getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true')
    expect(onValueChange).toHaveBeenCalledWith('week')
  })

  it('renders an item icon', () => {
    const { getByRole } = render(
      <SegmentedControl defaultValue="day" items={[{ value: 'day', label: 'Day', icon: 'Sun' }]} />,
    )
    expect(getByRole('radio', { name: /Day/ }).querySelector('[data-slot="segmented-control-icon"]')).toHaveTextContent(
      'Sun',
    )
  })
})
