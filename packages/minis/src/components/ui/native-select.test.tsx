import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Field } from './field'
import { NativeSelect } from './native-select'

describe('NativeSelect', () => {
  it('keeps the native select, ref and uncontrolled value across decoration changes', () => {
    const ref = createRef<HTMLSelectElement>()
    const control = (after?: string) => (
      <NativeSelect ref={ref} aria-label="City" after={after}>
        <option value="a">A</option>
        <option value="b">B</option>
      </NativeSelect>
    )
    const { container, getByRole, rerender } = render(control())
    const node = getByRole('combobox', { name: 'City' }) as HTMLSelectElement
    node.focus()
    fireEvent.change(node, { target: { value: 'b' } })

    rerender(control('More'))
    expect(ref.current).toBe(node)
    expect(container.querySelector('[data-slot="native-select-field"]')).toContainElement(node)
    expect(container.querySelector('[data-slot="native-select-after"]')).toHaveTextContent('More')
    expect(node).toHaveFocus()

    rerender(control())
    expect(node).toHaveFocus()
    expect(node).toHaveValue('b')
  })

  it('reserves logical padding for both inset adornments', () => {
    const { container, getByRole } = render(
      <NativeSelect aria-label="City" before="Pin" after="More">
        <option>One</option>
      </NativeSelect>,
    )
    const select = getByRole('combobox', { name: 'City' })
    expect(select).toHaveClass(
      'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
    )
    expect(container.querySelector('[data-slot="native-select-before"]')).toHaveTextContent('Pin')
    const after = container.querySelector('[data-slot="native-select-after"]')
    expect(after).toHaveTextContent('More')
    expect(after?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps a minimum height and reserves chevron space at every size', () => {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { getByRole, unmount } = render(
        <NativeSelect aria-label="City" size={size}>
          <option>One</option>
        </NativeSelect>,
      )
      const select = getByRole('combobox', { name: 'City' })
      expect(select).toHaveClass(
        `min-h-control-${size}`,
        `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size}))]`,
      )
      unmount()
    }
  })

  it('supports register-style changes, disabled FormData exclusion and Field association', () => {
    const onChange = vi.fn()
    const form = (disabled: boolean) => (
      <form>
        <Field label="City" description="We ship here.">
          <NativeSelect name="city" defaultValue="msk" onChange={onChange} disabled={disabled}>
            <option value="msk">Moscow</option>
            <option value="spb">Petersburg</option>
          </NativeSelect>
        </Field>
      </form>
    )
    const { container, rerender } = render(form(false))
    const select = container.querySelector('select') as HTMLSelectElement
    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.htmlFor).toBe(select.id)
    expect(select).toHaveAttribute('aria-describedby', container.querySelector('[data-slot="field-description"]')?.id)
    expect(select.name).toBe('city')
    fireEvent.change(select, { target: { value: 'spb' } })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('city')).toBe('spb')

    rerender(form(true))
    expect(select).toBeDisabled()
    expect(new FormData(container.querySelector('form') as HTMLFormElement).has('city')).toBe(false)
  })
})
