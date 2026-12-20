import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Popover } from './popover'

const meta: Meta<typeof Popover> = {
  title: 'Overlays/Popover',
  component: Popover,
}

export default meta

type Story = StoryObj<typeof Popover>

export const Default: Story = {
  args: {
    trigger: <Button>Open popover</Button>,
    children: 'Popover content. Click outside or press Escape to close.',
  },
}
