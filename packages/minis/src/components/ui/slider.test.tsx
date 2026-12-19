import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Slider, sliderVariants } from './slider'

describe('Slider', () => {
  it('renders input with data-slot slider, className, native props, and ref', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Slider type="range" ref={ref} id="x" className="text-muted-foreground" />)
    const el = container.firstElementChild as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'slider')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(sliderVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Slider type="range" />)
    expect((def.firstElementChild as HTMLElement).className).toBe(sliderVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Slider type="range" size={size} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(sliderVariants({ size }))
    }
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Slider type="range" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })
})
