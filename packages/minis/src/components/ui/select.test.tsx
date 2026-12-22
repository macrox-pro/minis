import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Select, selectVariants } from './select'

describe('Select', () => {
  it('renders select with data-slot select, className, native props, and ref', () => {
    const ref = createRef<HTMLSelectElement>()
    const { container } = render(
      <Select ref={ref} id="x" className="text-muted-foreground">
        <option>One</option>
      </Select>,
    )
    const el = container.firstElementChild as HTMLSelectElement
    expect(el.tagName).toBe('SELECT')
    expect(el).toHaveAttribute('data-slot', 'select')
    expect(el).toHaveTextContent('One')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(selectVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(
      <Select>
        <option>One</option>
      </Select>,
    )
    expect((def.firstElementChild as HTMLElement).className).toBe(selectVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(
        <Select size={size}>
          <option>One</option>
        </Select>,
      )
      expect((container.firstElementChild as HTMLElement).className).toBe(selectVariants({ size }))
    }
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(
      <Select>
        <option>One</option>
      </Select>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })

  it('renders before and after and keeps the native ref on the select', () => {
    const ref = createRef<HTMLSelectElement>()
    const { container, getByLabelText } = render(
      <Select ref={ref} aria-label="City" before="Pin" after="More">
        <option>One</option>
      </Select>,
    )
    expect(container.querySelector('[data-slot="select-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="select-before"]')).toHaveTextContent('Pin')
    expect(container.querySelector('[data-slot="select-after"]')).toHaveTextContent('More')
    expect(ref.current).toBe(getByLabelText('City'))
  })
})
