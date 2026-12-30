import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Field } from './field'
import { NativeSelect, nativeSelectVariants } from './native-select'

describe('NativeSelect', () => {
  it('renders a native select in the field wrapper with slot, className, native props and ref', () => {
    const ref = createRef<HTMLSelectElement>()
    const { container } = render(
      <NativeSelect ref={ref} id="city" name="city" aria-label="City" className="text-muted-foreground">
        <option value="msk">Moscow</option>
        <option value="spb">Petersburg</option>
      </NativeSelect>,
    )
    const field = container.querySelector('[data-slot="native-select-field"]')
    const el = container.querySelector('select') as HTMLSelectElement
    expect(field).not.toBeNull()
    expect(el.tagName).toBe('SELECT')
    expect(el).toHaveAttribute('data-slot', 'native-select')
    expect(el).toHaveAttribute('id', 'city')
    expect(el).toHaveAttribute('name', 'city')
    expect(el.className).toBe(nativeSelectVariants({ className: 'text-muted-foreground' }))
    expect(el.className).toContain('appearance-none')
    expect(ref.current).toBe(el)
    expect(field?.contains(el)).toBe(true)
  })

  it('defaults to md and applies each size with reserved chevron end padding', () => {
    const { container: def } = render(
      <NativeSelect aria-label="City">
        <option>One</option>
      </NativeSelect>,
    )
    expect((def.querySelector('select') as HTMLElement).className).toBe(nativeSelectVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(
        <NativeSelect aria-label="City" size={size}>
          <option>One</option>
        </NativeSelect>,
      )
      const select = container.querySelector('select') as HTMLElement
      expect(select.className).toBe(nativeSelectVariants({ size }))
      expect(select.className).toContain(`min-h-control-${size}`)
      expect(select.className).toContain(
        `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size}))]`,
      )
    }
  })

  it('renders the built-in chevron in the after slot without aria or typography wrappers', () => {
    const { container } = render(
      <NativeSelect aria-label="City">
        <option>One</option>
      </NativeSelect>,
    )
    const select = container.querySelector('select') as HTMLElement
    const after = container.querySelector('[data-slot="native-select-after"]')
    expect(after?.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="native-select-before"]')).toBeNull()
    expect(select.className).toContain('text-size-body')
    expect(container.querySelector('[data-slot="text"]')).toBeNull()
    expect(container.querySelector('[data-slot="caption"]')).toBeNull()
  })

  it('keeps the native ref, adds start padding before, and reserves two icons when after is given', () => {
    const ref = createRef<HTMLSelectElement>()
    const { container, getByRole } = render(
      <NativeSelect ref={ref} aria-label="City" before="Pin" after="More">
        <option>One</option>
      </NativeSelect>,
    )
    const select = getByRole('combobox', { name: 'City' }) as HTMLSelectElement
    expect(container.querySelector('[data-slot="native-select-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="native-select-before"]')).toHaveTextContent('Pin')
    const after = container.querySelector('[data-slot="native-select-after"]')
    expect(after).toHaveTextContent('More')
    expect(after?.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    expect(select.className).toContain(
      'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
    expect(select.className).toContain(
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
    )
    expect(select.className).not.toContain(
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
    expect(ref.current).toBe(select)
  })

  it.each(['sm', 'md', 'lg'] as const)('reserves both icon slots and slot sizing at %s', (size) => {
    const view = render(
      <NativeSelect aria-label="City" size={size} before="Pin" after="More">
        <option>One</option>
      </NativeSelect>,
    )
    const select = view.container.querySelector('select') as HTMLElement
    expect(select.className).toContain(
      `ps-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size}))]`,
    )
    expect(select.className).toContain(
      `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size})+var(--minis-gap-control-${size}))]`,
    )
    const after = view.container.querySelector('[data-slot="native-select-after"]')
    expect(after?.firstElementChild?.className).toContain('pointer-events-none inline-flex items-center')
    expect(after?.firstElementChild?.className).toContain(`gap-gap-control-${size}`)
    expect(after?.className).toContain(`[&_svg]:size-icon-${size}`)
  })

  it('retains focus and uncontrolled edits across decoration changes', () => {
    const control = (after?: string) => (
      <NativeSelect aria-label="City" after={after}>
        <option value="a">A</option>
        <option value="b">B</option>
      </NativeSelect>
    )
    const { container, rerender } = render(control())
    const node = container.querySelector('select')!
    node.focus()
    fireEvent.change(node, { target: { value: 'b' } })
    rerender(control('More'))
    expect(node).toHaveFocus()
    rerender(control())
    expect(node).toHaveFocus()
    expect(node).toHaveValue('b')
  })

  it('supports register-style change handlers, disabled and Field association', () => {
    const onChange = vi.fn()
    const { container } = render(
      <Field label="City" description="We ship here.">
        <NativeSelect name="city" defaultValue="msk" onChange={onChange} disabled>
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </NativeSelect>
      </Field>,
    )
    const select = container.querySelector('select') as HTMLSelectElement
    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.htmlFor).toBe(select.id)
    expect(select).toBeDisabled()
    expect(select.getAttribute('aria-describedby')).toBe(container.querySelector('[data-slot="field-description"]')?.id)
    expect(select.name).toBe('city')
    expect(select.className).toContain('disabled:opacity-disabled')
    fireEvent.change(select, { target: { value: 'spb' } })
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
