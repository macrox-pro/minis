import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Divider } from './divider'

describe('Divider', () => {
  it('is hidden from assistive tech by default and semantic when decorative is false', () => {
    const { container, rerender } = render(<Divider />)
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).not.toHaveAttribute('role', 'separator')

    rerender(<Divider decorative={false} />)
    expect(el).toHaveAttribute('role', 'separator')
    expect(el).not.toHaveAttribute('aria-hidden')
    expect(el).not.toHaveAttribute('aria-orientation')

    rerender(<Divider decorative={false} orientation="vertical" />)
    expect(el).toHaveAttribute('aria-orientation', 'vertical')
  })
})
