import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { List, listVariants } from './list'

describe('List', () => {
  it('renders ul with data-slot list, className, native props, and ref', () => {
    const ref = createRef<HTMLUListElement>()
    const { container } = render(
      <List ref={ref} id="x" className="text-muted-foreground">
        <li>Item</li>
      </List>,
    )
    const el = container.firstElementChild as HTMLUListElement
    expect(el.tagName).toBe('UL')
    expect(el).toHaveAttribute('data-slot', 'list')
    expect(el).toHaveTextContent('Item')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(listVariants({ className: 'text-muted-foreground' }))
    expect(el.className).toContain('gap-space-2')
    expect(ref.current).toBe(el)
  })
})
