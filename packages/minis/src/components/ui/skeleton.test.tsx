import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Skeleton, skeletonVariants } from './skeleton'

describe('Skeleton', () => {
  it('renders div with data-slot skeleton, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Skeleton ref={ref} id="x" className="text-muted-foreground">
        Skeleton
      </Skeleton>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'skeleton')
    expect(el).toHaveTextContent('Skeleton')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(skeletonVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
    expect(el).toHaveAttribute('aria-hidden', 'true')
  })
})
