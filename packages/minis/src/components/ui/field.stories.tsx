import type { Meta, StoryObj } from '@storybook/react-vite'

import { Field } from './field'
import { Input } from './input'

const meta: Meta<typeof Field> = {
  title: 'Forms/Field',
  component: Field,
}

export default meta

type Story = StoryObj<typeof Field>

export const Default: Story = {
  render: (args) => (
    <Field {...args}>
      <label htmlFor="email">Email</label>
      <Input id="email" name="email" placeholder="Email" />
    </Field>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
