import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Divider, dividerVariants } from './divider'

describe('Divider', () => {
  it('renders div with data-slot divider, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(<Divider ref={ref} id="x" className="my-space-2" />)
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'divider')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(dividerVariants({ className: 'my-space-2' }))
    expect(ref.current).toBe(el)
  })

  it('defaults to a horizontal decorative hairline', () => {
    const { container } = render(<Divider />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toBe(dividerVariants({ orientation: 'horizontal' }))
    expect(el.className).toContain('h-px')
    expect(el.className).toContain('w-full')
    expect(el.className).toContain('bg-border')
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).not.toHaveAttribute('role', 'separator')
  })

  it('applies the vertical recipe', () => {
    const { container } = render(<Divider orientation="vertical" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toBe(dividerVariants({ orientation: 'vertical' }))
    expect(el.className).toContain('w-px')
    expect(el.className).toContain('self-stretch')
    expect(el.className).toContain('bg-border')
  })

  it('hides a decorative divider and omits the separator role', () => {
    const { container } = render(<Divider decorative />)
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).not.toHaveAttribute('role', 'separator')
  })

  it('exposes a semantic horizontal separator', () => {
    const { container } = render(<Divider decorative={false} />)
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('role', 'separator')
    expect(el).not.toHaveAttribute('aria-hidden')
    expect(el).not.toHaveAttribute('aria-orientation')
  })

  it('sets aria-orientation vertical on a semantic vertical separator', () => {
    const { container } = render(<Divider decorative={false} orientation="vertical" />)
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('role', 'separator')
    expect(el).toHaveAttribute('aria-orientation', 'vertical')
    expect(el).not.toHaveAttribute('aria-hidden')
  })
})
