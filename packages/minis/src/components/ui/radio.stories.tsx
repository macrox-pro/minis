import type { Meta, StoryObj } from '@storybook/react-vite'

import { Field } from './field'
import { Radio } from './radio'
import { Stack } from './stack'

const meta: Meta<typeof Radio> = {
  parameters: {
    docs: {
      description: {
        component:
          'Radio is a native radio input for caller-owned groups. It stays uncontrolled without `checked` and works with `register()`.',
      },
    },
  },
  title: 'Forms/Radio',
  component: Radio,
  args: { name: 'plan', value: 'free' },
}

export default meta

type Story = StoryObj<typeof Radio>

export const Default: Story = {
  render: (args) => (
    <Stack gap="sm">
      <Field label="Free plan">
        <Radio {...args} defaultChecked />
      </Field>
      <Field label="Pro plan">
        <Radio {...args} value="pro" />
      </Field>
    </Stack>
  ),
}

export const SizeSm: Story = {
  render: (args) => (
    <Field label="Small radio">
      <Radio {...args} size="sm" />
    </Field>
  ),
}

export const SizeLg: Story = {
  render: (args) => (
    <Field label="Large radio">
      <Radio {...args} size="lg" />
    </Field>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <Field label="Disabled plan">
      <Radio {...args} disabled defaultChecked />
    </Field>
  ),
}
