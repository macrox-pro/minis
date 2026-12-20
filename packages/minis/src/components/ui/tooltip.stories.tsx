import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tooltip } from './tooltip'

const meta: Meta<typeof Tooltip> = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
}

export default meta

type Story = StoryObj<typeof Tooltip>

export const Default: Story = {
  render: (args) => (
    <Tooltip {...args}>
      <p>In-tree tooltip surface.</p>
    </Tooltip>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
