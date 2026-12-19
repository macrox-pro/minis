import type { Meta, StoryObj } from '@storybook/react-vite'

import { ButtonGroup } from './button-group'

const meta: Meta<typeof ButtonGroup> = {
  title: 'Actions/ButtonGroup',
  component: ButtonGroup,
  args: { children: 'Actions' },
}

export default meta

type Story = StoryObj<typeof ButtonGroup>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
