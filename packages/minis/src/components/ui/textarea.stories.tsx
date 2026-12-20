import type { Meta, StoryObj } from '@storybook/react-vite'

import { Textarea } from './textarea'

const meta: Meta<typeof Textarea> = {
  title: 'Forms/Textarea',
  component: Textarea,
  args: { 'aria-label': 'Notes', placeholder: 'Notes', name: 'notes' },
}

export default meta

type Story = StoryObj<typeof Textarea>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Saved notes' } }
