import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ProseList } from './prose-list'

describe('ProseList', () => {
  it('renders ul by default and ol when ordered', () => {
    const { container, rerender } = render(
      <ProseList>
        <li>Item</li>
      </ProseList>,
    )
    expect(container.firstElementChild?.tagName).toBe('UL')
    expect(container.firstElementChild).toHaveAttribute('data-slot', 'prose-list')

    rerender(
      <ProseList ordered>
        <li>First</li>
      </ProseList>,
    )
    expect(container.firstElementChild?.tagName).toBe('OL')
    expect(container.firstElementChild).toHaveAttribute('data-slot', 'prose-list')
  })
})
