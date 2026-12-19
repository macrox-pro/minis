import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Popover, popoverVariants } from './popover'

describe('Popover', () => {
  it('renders div with data-slot popover, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Popover ref={ref} id="x" className="text-muted-foreground">
        Popover
      </Popover>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'popover')
    expect(el).toHaveTextContent('Popover')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(popoverVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
