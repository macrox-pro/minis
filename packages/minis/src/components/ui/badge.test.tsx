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

  it('defaults to mode new and size md', () => {
    const { container } = render(<Badge>3</Badge>)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toBe(badgeVariants({ mode: 'new', size: 'md' }))
    expect(el.className).toContain('bg-primary')
  })

  it('applies mode prominent and each size', () => {
    const { container } = render(
      <Badge mode="prominent" size="sm">
        8
      </Badge>,
    )
    expect((container.firstElementChild as HTMLElement).className).toBe(
      badgeVariants({ mode: 'prominent', size: 'sm' }),
    )
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container: sized } = render(<Badge size={size}>3</Badge>)
      expect((sized.firstElementChild as HTMLElement).className).toBe(badgeVariants({ size }))
    }
  })

  it('preserves empty text when a count limit is set', () => {
    const { container } = render(<Badge max={99}> </Badge>)
    expect(container.firstElementChild).not.toHaveTextContent('0')
  })

  it('caps a count and can render a dot', () => {
    const { container, rerender } = render(<Badge max={99}>{120}</Badge>)
    expect(container.firstElementChild).toHaveTextContent('99+')
    rerender(<Badge type="dot" aria-label="Unread" />)
    expect(container.firstElementChild).toHaveTextContent('')
    expect((container.firstElementChild as HTMLElement).className).toContain('size-2')
    expect((container.firstElementChild as HTMLElement).className).not.toContain('h-icon-md')
    expect((container.firstElementChild as HTMLElement).className).not.toContain('min-w-icon-md')
  })
})
