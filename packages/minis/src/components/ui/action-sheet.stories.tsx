import type { Meta, StoryObj } from '@storybook/react-vite'

import { ActionSheet } from './action-sheet'

const meta: Meta<typeof ActionSheet> = {
  title: 'Overlays/ActionSheet',
  component: ActionSheet,
  args: { children: 'Action' },
}

export default meta

type Story = StoryObj<typeof ActionSheet>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
