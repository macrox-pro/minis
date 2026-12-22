import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox } from './checkbox'
import { Field } from './field'

const meta: Meta<typeof Checkbox> = {
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox is a native checkbox with square icon sizing and a four-pixel radius so the mark stays square. It stays uncontrolled without `checked` and works with `register()`.',
      },
    },
  },
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: { name: 'subscribe' },
}

export default meta

type Story = StoryObj<typeof Checkbox>

export const Default: Story = {
  render: (args) => (
    <Field label="Subscribe to updates">
      <Checkbox {...args} />
    </Field>
  ),
}

export const SizeSm: Story = {
  render: (args) => (
    <Field label="Small checkbox">
      <Checkbox {...args} size="sm" />
    </Field>
  ),
}

export const SizeLg: Story = {
  render: (args) => (
    <Field label="Large checkbox">
      <Checkbox {...args} size="lg" />
    </Field>
  ),
}

export const Checked: Story = {
  render: (args) => (
    <Field label="Already subscribed">
      <Checkbox {...args} defaultChecked />
    </Field>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <Field label="Disabled option">
      <Checkbox {...args} disabled defaultChecked />
    </Field>
  ),
}
