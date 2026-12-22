import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPencil } from '@tabler/icons-react'

import { Textarea } from '@macrox-pro/minis'

const meta: Meta<typeof Textarea> = {
  parameters: {
    docs: {
      description: {
        component: 'Textarea is the native textarea with the shared field look and a start-aligned adornment pair.',
      },
    },
  },
  title: 'Forms/Textarea',
  component: Textarea,
  args: { 'aria-label': 'Notes', placeholder: 'Notes', name: 'notes' },
}

export default meta

type Story = StoryObj<typeof Textarea>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Saved notes' } }

export const Before: Story = {
  args: {
    'aria-label': 'Notes',
    name: 'notes',
    placeholder: 'Notes',
    before: <IconPencil aria-hidden="true" />,
  },
}
