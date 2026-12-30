import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Input } from './input'

describe('Input', () => {
  it('keeps a stable wrapper while decorations change and preserves focus and uncontrolled edits', () => {
    const control = (after?: string) => <Input aria-label="Email" after={after} />
    const { container, getByLabelText, rerender } = render(control())
    const field = container.querySelector('[data-slot="input-field"]')
    const node = getByLabelText('Email') as HTMLInputElement
    node.focus()
    fireEvent.change(node, { target: { value: 'B' } })

    rerender(control('More'))
    expect(container.querySelector('[data-slot="input-field"]')).toBe(field)
    expect(container.querySelector('[data-slot="input-after"]')).toHaveTextContent('More')
    expect(container.querySelector('[data-slot="input-before"]')).toBeNull()
    expect(node).toHaveFocus()

    rerender(control())
    expect(node).toHaveFocus()
    expect(node).toHaveValue('B')
  })

  it('reserves logical padding for inset adornments', () => {
    const { getByLabelText, rerender } = render(<Input aria-label="Search" before="Find" after="Clear" />)
    const input = getByLabelText('Search')
    expect(input).toHaveClass(
      'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )

    rerender(<Input aria-label="Search" before="Find" />)
    expect(input).not.toHaveClass(
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
  })

  it('uses minimum-height control tokens instead of fixed heights', () => {
    const { getByLabelText, rerender } = render(<Input aria-label="Email" />)
    expect(getByLabelText('Email')).toHaveClass('min-h-control-md')
    for (const size of ['sm', 'md', 'lg'] as const) {
      rerender(<Input aria-label="Email" size={size} />)
      expect(getByLabelText('Email')).toHaveClass(`min-h-control-${size}`)
    }
  })
})
