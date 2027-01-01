import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconLock } from '@tabler/icons-react'
import { useState } from 'react'

import { Field, PinInput } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof PinInput> = {
  parameters: {
    docs: {
      description: {
        component:
          'PinInput renders native digit cells acting as one field. `getDigitLabel` overrides each cell’s accessible name with its zero-based index and total count; shrinking `length` truncates the value and notifies `onValueChange` once. `id` and `ref` sit on the first cell, `aria-describedby` and `aria-invalid` apply to every cell, the group blurs once, and the value flows through `Controller` with `onValueChange`.',
      },
    },
  },
  title: 'Forms/PinInput',
  component: PinInput,
  argTypes: {
    size: sizeControl,
    before: { control: false },
    after: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof PinInput>

export const Default: Story = {
  render: function DefaultStory(args) {
    const [value, setValue] = useState('')
    return (
      <div className="flex flex-col gap-space-2">
        <p className="m-0">Enter the code</p>
        <PinInput {...args} value={value} onValueChange={setValue} />
        <p className="m-0 text-muted-foreground">Value: {value || 'empty'}</p>
      </div>
    )
  },
  parameters: desc(
    'Controlled with `value` and `onValueChange`. Type digits, paste a code, or press Backspace and the arrow keys: focus moves cell by cell and the combined value updates below.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-space-2">
      <PinInput size="sm" aria-label="Small code" />
      <PinInput size="md" aria-label="Medium code" />
      <PinInput size="lg" aria-label="Large code" />
    </div>
  ),
  parameters: desc('Three sizes: `sm`, `md` (default), and `lg`. Every cell is a square of the matching control size.'),
}

export const Lengths: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-space-2">
      <PinInput length={4} aria-label="Four-digit code" />
      <PinInput length={6} aria-label="Six-digit code" />
    </div>
  ),
  parameters: desc('`length` sets the number of cells (at least two): a four-digit code and a six-digit code.'),
}

export const CustomDigitLabels: Story = {
  render: () => (
    <PinInput
      aria-label="Verification code"
      defaultValue="12"
      getDigitLabel={(index, count) => `Code digit ${index + 1} of ${count}`}
    />
  ),
  parameters: desc(
    '`getDigitLabel(index, count)` supplies each cell’s complete accessible name with a zero-based index and the total cell count.',
  ),
}

export const Masked: Story = {
  render: () => <PinInput defaultValue="12" mask />,
  parameters: desc('`mask` shows bullets instead of digits while the value stays numeric.'),
}

export const Before: Story = {
  render: () => <PinInput before={<IconLock aria-hidden="true" />} />,
  parameters: desc('The `before` slot renders a leading icon beside the cells.'),
}

export const Disabled: Story = {
  render: () => <PinInput defaultValue="12" disabled />,
  parameters: desc('A disabled PinInput dims every cell and ignores focus and typing.'),
}

export const WithField: Story = {
  render: () => (
    <Field label="Code" error="The code must have four digits.">
      <PinInput length={4} defaultValue="1" />
    </Field>
  ),
  parameters: desc(
    'Inside `Field` with an error: `aria-invalid` and `aria-describedby` reach every cell, so screen readers announce the error at any cell.',
  ),
}
