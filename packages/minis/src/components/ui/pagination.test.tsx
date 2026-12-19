import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Pagination, paginationVariants } from './pagination'

describe('Pagination', () => {
  it('renders nav with data-slot pagination, className, native props, and ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Pagination ref={ref} id="x" className="text-muted-foreground">
        1
      </Pagination>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('NAV')
    expect(el).toHaveAttribute('data-slot', 'pagination')
    expect(el).toHaveTextContent('1')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(paginationVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
