import { fireEvent, render } from '@testing-library/react'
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
    const el = container.querySelector('select') as HTMLSelectElement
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
    expect((def.querySelector('select') as HTMLElement).className).toBe(selectVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(
        <Select size={size}>
          <option>One</option>
        </Select>,
      )
      expect((container.querySelector('select') as HTMLElement).className).toBe(selectVariants({ size }))
    }
  })

  it('applies typography tokens on the control and mounts no Typography slot', () => {
    const { container } = render(
      <Select>
        <option>One</option>
      </Select>,
    )
    const el = container.querySelector('select') as HTMLElement
    expect(el.className).toContain('text-size-body')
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
  it('retains focus and uncontrolled edits across decoration changes', () => {
    const control = (after?: string) => (
      <Select after={after}>
        <option>A</option>
        <option>B</option>
      </Select>
    )
    const { container, rerender } = render(control())
    const node = container.querySelector('select')!
    node.focus()
    fireEvent.change(node, { target: { value: 'B' } })
    rerender(control('More'))
    expect(node).toHaveFocus()
    rerender(control())
    expect(node).toHaveFocus()
    expect(node).toHaveValue('B')
  })
})
