import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Tooltip, tooltipVariants } from './tooltip'

describe('Tooltip', () => {
  it('renders div with data-slot tooltip, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Tooltip ref={ref} id="x" className="text-muted-foreground">
        Tooltip
      </Tooltip>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'tooltip')
    expect(el).toHaveTextContent('Tooltip')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(tooltipVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
