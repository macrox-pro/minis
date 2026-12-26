import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Spinner, spinnerVariants } from './spinner'

describe('Spinner', () => {
  it('renders span with data-slot spinner, className, native props, and ref', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Spinner ref={ref} id="x" className="text-muted-foreground">
        Loading
      </Spinner>,
    )
    const el = container.firstElementChild as HTMLSpanElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'spinner')
    expect(el).toHaveTextContent('Loading')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(spinnerVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Spinner>Loading</Spinner>)
    expect((def.firstElementChild as HTMLElement).className).toBe(spinnerVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Spinner size={size}>Loading</Spinner>)
      expect((container.firstElementChild as HTMLElement).className).toBe(spinnerVariants({ size }))
    }
  })

  it('renders a default spinning indicator', () => {
    const { container } = render(<Spinner />)
    expect(container.querySelector('[data-slot="spinner"] svg')).toHaveClass('motion-reduce:animate-none')
    expect(container.querySelector('[data-slot="spinner"]')).toHaveAttribute('role', 'status')
  })

  it('defaults color to accent, paints each color, and draws the md ring at size-icon-lg', () => {
    const def = render(<Spinner />)
    expect((def.container.firstElementChild as HTMLElement).className).toBe(
      spinnerVariants({ size: 'md', color: 'accent' }),
    )
    expect((def.container.firstElementChild as HTMLElement).className).toContain('text-accent')
    expect((def.container.firstElementChild as HTMLElement).className).toContain('[&_svg]:size-icon-lg')
    def.unmount()
    for (const color of ['accent', 'primary', 'muted', 'destructive', 'success'] as const) {
      const { container } = render(<Spinner color={color} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(spinnerVariants({ color }))
    }
  })
})
