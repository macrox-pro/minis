import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Stack, stackVariants } from './stack'

describe('Stack', () => {
  it('renders div with data-slot stack, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Stack ref={ref} id="x" className="text-muted-foreground">
        Item
      </Stack>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'stack')
    expect(el).toHaveTextContent('Item')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(stackVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('defaults to column, md gap, and stretch align', () => {
    const { container } = render(<Stack>Item</Stack>)
    expect((container.firstElementChild as HTMLElement).className).toBe(
      stackVariants({ direction: 'column', gap: 'md', align: 'stretch' }),
    )
  })

  it('applies direction, gap, and align variants', () => {
    const { container } = render(
      <Stack direction="row" gap="lg" align="center">
        Item
      </Stack>,
    )
    expect((container.firstElementChild as HTMLElement).className).toBe(
      stackVariants({ direction: 'row', gap: 'lg', align: 'center' }),
    )
  })
})
