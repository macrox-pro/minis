import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Switch, switchVariants } from './switch'

describe('Switch', () => {
  it('renders button with data-slot switch, className, native props, and ref', () => {
    const ref = createRef<HTMLButtonElement>()
    const { container } = render(
      <Switch type="button" ref={ref} id="x" className="text-muted-foreground">
        On
      </Switch>,
    )
    const el = container.firstElementChild as HTMLButtonElement
    expect(el.tagName).toBe('BUTTON')
    expect(el).toHaveAttribute('data-slot', 'switch')
    expect(el).toHaveTextContent('On')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(switchVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Switch type="button">On</Switch>)
    expect((def.firstElementChild as HTMLElement).className).toBe(switchVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(
        <Switch type="button" size={size}>
          On
        </Switch>,
      )
      expect((container.firstElementChild as HTMLElement).className).toBe(switchVariants({ size }))
    }
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Switch type="button">On</Switch>)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })
})
