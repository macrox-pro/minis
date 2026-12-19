import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Input, inputVariants } from './input'

describe('Input', () => {
  it('renders input with data-slot input, className, native props, and ref', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Input ref={ref} id="x" className="text-muted-foreground" />)
    const el = container.firstElementChild as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'input')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(inputVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Input />)
    expect((def.firstElementChild as HTMLElement).className).toBe(inputVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Input size={size} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(inputVariants({ size }))
    }
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Input />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })
})
