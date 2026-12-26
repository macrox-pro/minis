import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Checkbox } from './checkbox'
import { Field, fieldVariants } from './field'
import { Input } from './input'
import { Label } from './label'
import { Radio } from './radio'
import { SegmentedControl } from './segmented-control'
import { CalendarStrip } from './calendar-strip'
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

  it('keeps the caller aria-describedby beside the description and error', () => {
    const { getByLabelText, getByText } = render(
      <Field label="Email" description="Work address" error="Required">
        <Input aria-describedby="ext" />
      </Field>,
    )
    const input = getByLabelText('Email')
    const described = input.getAttribute('aria-describedby') as string

    expect(described.startsWith('ext')).toBe(true)
    expect(described).toContain(getByText('Work address').id)
    expect(described).toContain(getByText('Required').id)
  })

  it('keeps the caller aria-invalid when no error is given', () => {
    const { getByLabelText } = render(
      <Field label="Email">
        <Input aria-invalid={true} aria-describedby="ext" />
      </Field>,
    )
    const input = getByLabelText('Email')

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'ext')
  })

  it('puts Checkbox, Radio, and Switch labels to the right with description and error under the label', () => {
    const checkbox = render(
      <Field orientation="horizontal" label="Subscribe" description="Weekly mail" error="Required">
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
      <Field orientation="horizontal" label="Free">
        <Radio name="plan" value="free" />
      </Field>,
    )
    expect(radio.getByLabelText('Free')).toHaveAttribute('data-slot', 'radio')
    expect(radio.getByLabelText('Free').closest('[data-slot="field-checker"]')).not.toBeNull()
    radio.unmount()

    const sw = render(
      <Field orientation="horizontal" label="Alerts">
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

  it('connects composed labels through wrappers and keeps error and hint IDs scoped', () => {
    const { getByLabelText, getByText } = render(
      <>
        <Field description="Work only" error="Required">
          <Label>Email</Label>
          <div>
            <Input aria-describedby="external" />
          </div>
        </Field>
        <Field orientation="horizontal">
          <Checkbox />
          <Label>Subscribe</Label>
        </Field>
      </>,
    )
    const input = getByLabelText('Email')
    expect(input).toHaveAttribute(
      'aria-describedby',
      `external ${getByText('Work only').id} ${getByText('Required').id}`,
    )
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(getByText('Email')).toHaveClass('font-weight-2')
    const checkbox = getByLabelText('Subscribe')
    expect(checkbox.id).not.toBe(input.id)
    expect(getByText('Subscribe')).toHaveClass('font-weight-3')
    fireEvent.click(getByText('Subscribe'))
    expect(checkbox).toBeChecked()
  })

  it('supports an explicitly associated label and wrapped control', () => {
    const { getByLabelText } = render(
      <Field orientation="horizontal">
        <span>
          <Checkbox id="subscribe" />
        </span>
        <Label htmlFor="subscribe">Subscribe</Label>
      </Field>,
    )
    expect(getByLabelText('Subscribe')).toHaveAttribute('id', 'subscribe')
  })

  it('uses regular horizontal labels and semibold vertical labels', () => {
    const { getByText, rerender } = render(
      <Field label="Label" orientation="horizontal">
        <Checkbox />
      </Field>,
    )
    expect(getByText('Label')).toHaveClass('font-weight-3')
    rerender(
      <Field label="Label">
        <Input />
      </Field>,
    )
    expect(getByText('Label')).toHaveClass('font-weight-2')
  })

  it('labels checkers with typography tokens', () => {
    const { container } = render(
      <Field orientation="horizontal" label="Alerts">
        <Switch />
      </Field>,
    )
    const label = container.querySelector('[data-slot="field-label"]') as HTMLLabelElement

    expect(label.className).toContain('text-size-subheadline-1')
    expect(label.className).toContain('leading-subheadline-1')
    expect(label.className).toContain('font-weight-3')
  })
  it('keeps edits and focus when orientation changes and skips false errors', () => {
    const { getByRole, rerender } = render(
      <Field label="Name" error={false}>
        <Input />
      </Field>,
    )
    const input = getByRole('textbox')
    expect(input).not.toHaveAttribute('aria-invalid')
    input.focus()
    fireEvent.change(input, { target: { value: 'Ada' } })
    rerender(
      <Field orientation="horizontal" label="Name">
        <Input />
      </Field>,
    )
    expect(input).toHaveFocus()
    expect(getByRole('textbox')).toHaveValue('Ada')
    rerender(
      <Field>
        <Checkbox />
        <Label>OK</Label>
      </Field>,
    )
    fireEvent.click(getByRole('checkbox'))
    rerender(
      <Field orientation="horizontal" description="Hint">
        <Checkbox />
        <Label>OK</Label>
      </Field>,
    )
    expect(getByRole('checkbox')).toBeChecked()
    expect(getByRole('checkbox')).toHaveAccessibleDescription('Hint')
  })
  it('links labels and controls inside a shared wrapper or fragment', () => {
    const { getByRole, rerender } = render(
      <Field error="Required">
        <div>
          <Label>Name</Label>
          <Input />
        </div>
      </Field>,
    )
    expect(getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription('Required')
    rerender(
      <Field>
        <>
          <Label>Name</Label>
          <Input />
        </>
      </Field>,
    )
    expect(getByRole('textbox')).toHaveAccessibleName('Name')
  })
  it('names composite groups without selecting the first option on a label click', () => {
    const { getByText, getByRole, rerender } = render(
      <Field label="Plan">
        <SegmentedControl
          items={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
          defaultValue="b"
        />
      </Field>,
    )
    fireEvent.click(getByText('Plan'))
    expect(getByRole('radio', { name: 'B' })).toBeChecked()
    expect(getByRole('radiogroup')).toHaveAccessibleName('Plan')
    rerender(
      <Field>
        <Label>Day</Label>
        <CalendarStrip date={new Date()} onChange={() => {}} />
      </Field>,
    )
    expect(getByRole('group')).toHaveAccessibleName('Day')
    rerender(
      <Field label="Name">
        <Input />
      </Field>,
    )
    expect(getByRole('textbox')).toHaveAccessibleName('Name')
  })
})
