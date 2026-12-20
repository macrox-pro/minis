import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { AspectRatio, aspectRatioVariants } from './aspect-ratio'

describe('AspectRatio', () => {
  it('renders div with data-slot aspect-ratio, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <AspectRatio ref={ref} id="x" className="text-muted-foreground">
        Media
      </AspectRatio>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'aspect-ratio')
    expect(el).toHaveTextContent('Media')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(aspectRatioVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('applies the ratio to the box', () => {
    const { container } = render(<AspectRatio ratio={16 / 9}>Media</AspectRatio>)
    expect((container.firstElementChild as HTMLElement).style.aspectRatio).toMatch(/1\.777/)
  })
})
