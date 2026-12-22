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

  it('forwards the native step attribute', () => {
    const { container } = render(<Slider type="range" step={10} defaultValue={40} min={0} max={100} />)
    expect(container.firstElementChild).toHaveAttribute('step', '10')
    expect(container.firstElementChild).toHaveAttribute('value', '40')
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Slider type="range" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })

  it('renders before and after and keeps the native ref on the range input', () => {
    const ref = createRef<HTMLInputElement>()
    const { container, getByLabelText } = render(
      <Slider ref={ref} aria-label="Volume" before="Quiet" after="Loud" defaultValue={40} />,
    )
    expect(container.querySelector('[data-slot="slider-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="slider-before"]')).toHaveTextContent('Quiet')
    expect(container.querySelector('[data-slot="slider-after"]')).toHaveTextContent('Loud')
    expect(ref.current).toBe(getByLabelText('Volume'))
  })
})
