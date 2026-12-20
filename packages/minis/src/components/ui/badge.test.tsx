import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Badge, badgeVariants } from './badge'

describe('Badge', () => {
  it('renders span with data-slot badge, className, native props, and ref', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Badge ref={ref} id="x" className="text-muted-foreground">
        New
      </Badge>,
    )
    const el = container.firstElementChild as HTMLSpanElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'badge')
    expect(el).toHaveTextContent('New')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(badgeVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Badge>New</Badge>)
    expect((def.firstElementChild as HTMLElement).className).toBe(badgeVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Badge size={size}>New</Badge>)
      expect((container.firstElementChild as HTMLElement).className).toBe(badgeVariants({ size }))
    }
  })

  it('caps a count and can render a dot', () => {
    const { container, rerender } = render(<Badge max={99}>{120}</Badge>)
    expect(container.firstElementChild).toHaveTextContent('99+')
    rerender(<Badge type="dot" aria-label="Unread" />)
    expect(container.firstElementChild).toHaveTextContent('')
    expect((container.firstElementChild as HTMLElement).className).toContain('size-2')
  })
})
