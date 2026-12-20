import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Image, imageVariants } from './image'

describe('Image', () => {
  it('renders img with data-slot image, className, native props, and ref', () => {
    const ref = createRef<HTMLImageElement>()
    const { container } = render(<Image alt="Photo" ref={ref} id="x" className="text-muted-foreground" />)
    const el = container.firstElementChild as HTMLImageElement
    expect(el.tagName).toBe('IMG')
    expect(el).toHaveAttribute('data-slot', 'image')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(imageVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('shape defaults to rectangular and each shape applies its class', () => {
    const { container: def } = render(<Image alt="Photo" />)
    expect((def.firstElementChild as HTMLElement).className).toBe(imageVariants({ shape: 'rectangular' }))
    for (const shape of ['rectangular', 'rounded', 'square', 'circular'] as const) {
      const { container } = render(<Image alt="Photo" shape={shape} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(imageVariants({ shape }))
    }
  })

  it('omits object-fit classes when fit is omitted and applies cover or contain', () => {
    const { container: omitted } = render(<Image alt="Photo" />)
    const omittedEl = omitted.firstElementChild as HTMLImageElement
    expect(omittedEl.className).toBe(imageVariants({}))
    expect(omittedEl.className).not.toContain('object-cover')
    expect(omittedEl.className).not.toContain('object-contain')
    expect(omittedEl).not.toHaveAttribute('fit')

    for (const fit of ['cover', 'contain'] as const) {
      const { container } = render(<Image alt="Photo" fit={fit} />)
      const el = container.firstElementChild as HTMLImageElement
      expect(el.className).toBe(imageVariants({ fit }))
      expect(el).not.toHaveAttribute('fit')
    }
  })
})
