import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge } from './badge'

describe('Badge', () => {
  it('caps a count and renders a dot separately from count text', () => {
    const { container, rerender } = render(<Badge max={99}>120</Badge>)
    expect(container.firstElementChild).toHaveTextContent('99+')

    rerender(<Badge type="dot" aria-label="Unread" />)
    expect(container.firstElementChild).toHaveTextContent('')
    expect(container.firstElementChild).toHaveAttribute('aria-label', 'Unread')

    rerender(<Badge max={99}> </Badge>)
    expect(container.firstElementChild).not.toHaveTextContent('0')
  })
})
