import type { Meta, StoryObj } from '@storybook/react-vite'

import { Field } from './field'
import { Input } from './input'

const meta: Meta<typeof Field> = {
  parameters: {
    docs: {
      description: {
        component:
          'Field associates a label, description, and error with its single control child. Checkbox, Radio, and Switch render their copy to the right; the label carries the subheadline typography and points at the control id.',
      },
    },
  },
  title: 'Forms/Field',
  component: Field,
}

export default meta

type Story = StoryObj<typeof Field>

export const Default: Story = {
  args: {
    label: 'Email',
    description: 'Used for account notices.',
    children: <Input name="email" placeholder="Email" />,
  },
}

export const Error: Story = {
  args: {
    label: 'Email',
    error: 'Enter a valid email.',
    children: <Input name="email" placeholder="Email" />,
  },
}
