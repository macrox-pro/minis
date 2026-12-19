import type { Meta, StoryObj } from '@storybook/react-vite'

import { Field } from './field'

const meta: Meta<typeof Field> = {
  title: 'Forms/Field',
  component: Field,
  args: { children: 'Email' },
}

export default meta

type Story = StoryObj<typeof Field>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
