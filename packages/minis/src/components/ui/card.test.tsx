import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Card } from './card'

describe('Card', () => {
  it('prefers body over children, including falsy body values', () => {
    const { container, rerender } = render(
      <Card>
        <span>Child</span>
      </Card>,
    )
    expect(container.querySelector('[data-slot="card-body"]')).toBeNull()
    expect(container).toHaveTextContent('Child')

    rerender(
      <Card body="Body slot">
        <span>Child</span>
      </Card>,
    )
    expect(container.querySelector('[data-slot="card-body"]')).toHaveTextContent('Body slot')
    expect(container).not.toHaveTextContent('Child')

    for (const body of [0, '', false] as const) {
      rerender(
        <Card body={body}>
          <span>Child</span>
        </Card>,
      )
      const bodySlot = container.querySelector('[data-slot="card-body"]')
      expect(bodySlot).not.toBeNull()
      expect(container).not.toHaveTextContent('Child')
      if (body === 0) expect(bodySlot).toHaveTextContent('0')
    }
  })
})
