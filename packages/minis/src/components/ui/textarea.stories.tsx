import type { Meta, StoryObj } from '@storybook/react-vite'

import { Textarea } from './textarea'

const meta: Meta<typeof Textarea> = {
  title: 'Forms/Textarea',
  component: Textarea,
  args: { children: 'Notes' },
}

export default meta

type Story = StoryObj<typeof Textarea>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
