import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CalendarStrip } from './calendar-strip'
import { Checkbox } from './checkbox'
import { Field } from './field'
import { Input } from './input'
import { Label } from './label'
import { Radio } from './radio'
import { SegmentedControl } from './segmented-control'
import { Switch } from './switch'

describe('Field', () => {
  it('associates a label, description and error with the control and merges caller aria props', () => {
    const { getByLabelText, getByText, getByRole, rerender } = render(
      <Field label="Email" description="Work address" error="Required">
        <Input aria-describedby="ext" />
      </Field>,
    )
    const input = getByLabelText('Email')
    expect(getByRole('textbox')).toBe(input)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const describedBy = input.getAttribute('aria-describedby') as string
    expect(describedBy.startsWith('ext')).toBe(true)
    expect(describedBy).toContain(getByText('Work address').id)
    expect(describedBy).toContain(getByText('Required').id)

    rerender(
      <Field label="Email" error={false}>
        <Input aria-invalid={true} aria-describedby="ext" />
      </Field>,
    )
    expect(getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(getByLabelText('Email')).toHaveAttribute('aria-describedby', 'ext')
  })

  it('places checker labels to the right with description and error under the label', () => {
    const checkbox = render(
      <Field orientation="horizontal" label="Subscribe" description="Weekly mail" error="Required">
        <Checkbox />
      </Field>,
    )
    const box = checkbox.getByLabelText('Subscribe')
    const checker = box.closest('[data-slot="field-checker"]') as HTMLElement
    expect(checker.firstElementChild).toHaveAttribute('data-slot', 'checkbox')
    expect(checkbox.getByText('Weekly mail').closest('[data-slot="field-copy"]')).not.toBeNull()
    expect(checkbox.getByText('Required').closest('[data-slot="field-copy"]')).not.toBeNull()
    fireEvent.click(checkbox.getByText('Subscribe'))
    expect(box).toBeChecked()
    checkbox.unmount()

    for (const [label, control] of [
      ['Free', <Radio key="radio" name="plan" value="free" />],
      ['Alerts', <Switch key="switch" />],
    ] as const) {
      const view = render(
        <Field orientation="horizontal" label={label}>
          {control}
        </Field>,
      )
      expect(view.getByLabelText(label).closest('[data-slot="field-checker"]')).not.toBeNull()
      view.unmount()
    }
  })

  it('connects composed labels through wrappers and fragments without sharing control ids', () => {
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
      'external ' + getByText('Work only').id + ' ' + getByText('Required').id,
    )
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const checkbox = getByLabelText('Subscribe')
    expect(checkbox.id).not.toBe(input.id)
    fireEvent.click(getByText('Subscribe'))
    expect(checkbox).toBeChecked()
  })

  it('keeps edits and focus when orientation changes and names composite groups', () => {
    const { getByRole, getByText, rerender } = render(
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
        <CalendarStrip date={new Date()} onChange={() => undefined} />
      </Field>,
    )
    expect(getByRole('group')).toHaveAccessibleName('Day')
  })

  it('keeps a control checked and described across orientation changes', () => {
    const { getByRole, rerender } = render(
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
})
