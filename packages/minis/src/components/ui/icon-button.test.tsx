import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { IconButton, iconButtonVariants } from './icon-button'

describe('IconButton', () => {
  it('renders button with data-slot icon-button, className, native props, and ref', () => {
    const ref = createRef<HTMLButtonElement>()
    const { container } = render(
      <IconButton type="button" ref={ref} id="x" className="text-muted-foreground">
        ★
      </IconButton>,
    )
    const el = container.firstElementChild as HTMLButtonElement
    expect(el.tagName).toBe('BUTTON')
    expect(el).toHaveAttribute('data-slot', 'icon-button')
    expect(el).toHaveTextContent('★')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(iconButtonVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<IconButton type="button">★</IconButton>)
    expect((def.firstElementChild as HTMLElement).className).toBe(iconButtonVariants({ size: 'md' }))
    expect((def.firstElementChild as HTMLElement).className).toContain('shrink-0')
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(
        <IconButton type="button" size={size}>
          ★
        </IconButton>,
      )
      expect((container.firstElementChild as HTMLElement).className).toBe(iconButtonVariants({ size }))
    }
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<IconButton type="button">★</IconButton>)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-size-body')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })
})
