import type { Meta, StoryObj } from '@storybook/react-vite'

import { Snackbar } from './snackbar'

const meta: Meta<typeof Snackbar> = {
  title: 'Feedback/Snackbar',
  component: Snackbar,
  args: { children: 'Saved' },
}

export default meta

type Story = StoryObj<typeof Snackbar>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
