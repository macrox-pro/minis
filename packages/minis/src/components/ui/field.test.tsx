import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Checkbox } from './checkbox'
import { Field, fieldVariants } from './field'
import { Input } from './input'
import { Radio } from './radio'
import { Slider } from './slider'
import { Switch } from './switch'

describe('Field', () => {
  it('renders div with data-slot field, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Field ref={ref} id="x" className="text-muted-foreground">
        Email
      </Field>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'field')
    expect(el).toHaveTextContent('Email')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(fieldVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('associates the label with the control and exposes an error', () => {
    const { getByLabelText, getByRole } = render(
      <Field label="Email" description="Work address" error="Required">
        <Input />
      </Field>,
    )
    const input = getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(getByRole('textbox')).toBe(input)
    expect(
      getByLabelText('Email').closest('[data-slot="field"]')?.querySelector('[data-slot="field-description"]'),
    ).not.toBeNull()
  })

  it('keeps value-field labels above the control', () => {
    const { getByLabelText } = render(
      <Field label="Volume">
        <Slider />
      </Field>,
    )
    const field = getByLabelText('Volume').closest('[data-slot="field"]') as HTMLElement
    expect(field.querySelector('[data-slot="field-checker"]')).toBeNull()
    const label = field.querySelector('[data-slot="field-label"]') as HTMLElement
    const control = field.querySelector('[data-slot="slider"]') as HTMLElement
    expect(label.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('puts Checkbox, Radio, and Switch labels to the right with description and error under the label', () => {
    const checkbox = render(
      <Field label="Subscribe" description="Weekly mail" error="Required">
        <Checkbox />
      </Field>,
    )
    const box = checkbox.getByLabelText('Subscribe')
    const checker = box.closest('[data-slot="field-checker"]') as HTMLElement
    expect(checker).not.toBeNull()
    expect(checker.firstElementChild).toHaveAttribute('data-slot', 'checkbox')
    expect(checkbox.getByText('Weekly mail').closest('[data-slot="field-copy"]')).not.toBeNull()
    expect(checkbox.getByText('Required').closest('[data-slot="field-copy"]')).not.toBeNull()
    fireEvent.click(checkbox.getByText('Subscribe'))
    expect(box).toBeChecked()
    checkbox.unmount()

    const radio = render(
      <Field label="Free">
        <Radio name="plan" value="free" />
      </Field>,
    )
    expect(radio.getByLabelText('Free')).toHaveAttribute('data-slot', 'radio')
    expect(radio.getByLabelText('Free').closest('[data-slot="field-checker"]')).not.toBeNull()
    radio.unmount()

    const sw = render(
      <Field label="Alerts">
        <Switch />
      </Field>,
    )
    expect(sw.getByLabelText('Alerts')).toHaveAttribute('data-slot', 'switch')
    expect(sw.getByLabelText('Alerts').closest('[data-slot="field-checker"]')).not.toBeNull()
  })

  it('associates the label with an adorned Input', () => {
    const { getByLabelText, getByRole } = render(
      <Field label="Email">
        <Input before="Mail" />
      </Field>,
    )
    const input = getByLabelText('Email')
    expect(input).toHaveAttribute('data-slot', 'input')
    expect(getByRole('textbox')).toBe(input)
  })

  it('labels checkers with typography tokens', () => {
    const { container } = render(
      <Field label="Alerts">
        <Switch />
      </Field>,
    )
    const label = container.querySelector('[data-slot="field-label"]') as HTMLLabelElement

    expect(label.className).toContain('text-(length:--minis-font-size-subheadline-1)')
    expect(label.className).toContain('leading-(--minis-line-height-subheadline-1)')
    expect(label.className).toContain('font-(weight:--minis-font-weight-2)')
  })
})
