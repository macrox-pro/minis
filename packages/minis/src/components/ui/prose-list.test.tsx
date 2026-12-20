import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { ProseList, proseListVariants } from './prose-list'

describe('ProseList', () => {
  it('renders ul with data-slot prose-list, className, native props, and ref', () => {
    const ref = createRef<HTMLUListElement>()
    const { container } = render(
      <ProseList ref={ref} id="x" className="text-muted-foreground">
        <li>Item</li>
      </ProseList>,
    )
    const el = container.firstElementChild as HTMLUListElement
    expect(el.tagName).toBe('UL')
    expect(el).toHaveAttribute('data-slot', 'prose-list')
    expect(el).toHaveTextContent('Item')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(proseListVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
    expect(el.getAttribute('data-slot')).not.toBe('list')
  })

  it('renders ol when ordered', () => {
    const { container } = render(
      <ProseList ordered>
        <li>First</li>
      </ProseList>,
    )
    const el = container.firstElementChild as HTMLOListElement
    expect(el.tagName).toBe('OL')
    expect(el.className).toBe(proseListVariants({ ordered: true }))
  })
})
