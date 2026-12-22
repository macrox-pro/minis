import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Input, inputVariants } from './input'

describe('Input', () => {
  it('renders input with data-slot input, className, native props, and ref', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Input ref={ref} id="x" className="text-muted-foreground" />)
    const el = container.firstElementChild as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'input')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(inputVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Input />)
    expect((def.firstElementChild as HTMLElement).className).toBe(inputVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Input size={size} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(inputVariants({ size }))
    }
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Input />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })

  it('keeps the native input as the root when before and after are omitted', () => {
    const { container } = render(<Input aria-label="Email" />)
    expect(container.firstElementChild).toHaveAttribute('data-slot', 'input')
    expect(container.querySelector('[data-slot="input-before"]')).toBeNull()
    expect(container.querySelector('[data-slot="input-after"]')).toBeNull()
  })

  it('renders before and after and keeps the native ref on the input', () => {
    const ref = createRef<HTMLInputElement>()
    const { container, getByLabelText } = render(<Input ref={ref} aria-label="Search" before="Find" after="Clear" />)
    const field = container.querySelector('[data-slot="input-field"]')
    const input = getByLabelText('Search')
    expect(field).not.toBeNull()
    expect(container.querySelector('[data-slot="input-before"]')).toHaveTextContent('Find')
    expect(container.querySelector('[data-slot="input-after"]')).toHaveTextContent('Clear')
    expect(input.tagName).toBe('INPUT')
    expect(ref.current).toBe(input)
    expect(input.className).toContain(
      'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
    expect(input.className).toContain(
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
  })
})
