import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Tooltip } from './tooltip'

const meta: Meta<typeof Tooltip> = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
}

export default meta

type Story = StoryObj<typeof Tooltip>

export const Default: Story = {
  args: {
    trigger: <Button variant="secondary">Hover or focus</Button>,
    content: 'Tooltip hint',
  },
}
