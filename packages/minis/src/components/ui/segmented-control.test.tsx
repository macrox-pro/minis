import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { SegmentedControl, segmentedControlVariants } from './segmented-control'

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
})
