import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Empty, emptyVariants } from './empty'

describe('Empty', () => {
  it('renders div with data-slot empty, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Empty ref={ref} id="x" className="text-muted-foreground">
        Nothing here
      </Empty>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'empty')
    expect(el).toHaveTextContent('Nothing here')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(emptyVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
