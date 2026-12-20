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

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
