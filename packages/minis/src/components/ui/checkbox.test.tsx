import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Checkbox, checkboxVariants } from './checkbox'

describe('Checkbox', () => {
  it('renders input with data-slot checkbox, className, native props, and ref', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Checkbox type="checkbox" ref={ref} id="x" className="text-muted-foreground" />)
    const el = container.firstElementChild as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'checkbox')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(checkboxVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Checkbox type="checkbox" />)
    expect((def.firstElementChild as HTMLElement).className).toBe(checkboxVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Checkbox type="checkbox" size={size} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(checkboxVariants({ size }))
    }
  })

  it('uses the icon size scale rather than the control height', () => {
    const { container } = render(<Checkbox type="checkbox" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('size-icon-md')
    expect(el.className).not.toContain('size-control-md')
    expect(el.className).toContain('checked:bg-primary')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
  })
})
