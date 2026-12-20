import type { Meta, StoryObj } from '@storybook/react-vite'

import { Popover } from './popover'

const meta: Meta<typeof Popover> = {
  title: 'Overlays/Popover',
  component: Popover,
}

export default meta

type Story = StoryObj<typeof Popover>

export const Default: Story = {
  render: (args) => (
    <Popover {...args}>
      <p>In-tree popover surface.</p>
    </Popover>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
