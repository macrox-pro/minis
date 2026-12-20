import type { Meta, StoryObj } from '@storybook/react-vite'

import { ActionSheet } from './action-sheet'
import { Button } from './button'

const meta: Meta<typeof ActionSheet> = {
  title: 'Overlays/ActionSheet',
  component: ActionSheet,
}

export default meta

type Story = StoryObj<typeof ActionSheet>

export const Default: Story = {
  render: (args) => (
    <ActionSheet {...args}>
      <Button variant="secondary">Share</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="ghost">Cancel</Button>
    </ActionSheet>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
