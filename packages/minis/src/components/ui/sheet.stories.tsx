import type { Meta, StoryObj } from '@storybook/react-vite'

import { Sheet } from './sheet'

const meta: Meta<typeof Sheet> = {
  title: 'Overlays/Sheet',
  component: Sheet,
  args: { children: 'Sheet' },
}

export default meta

type Story = StoryObj<typeof Sheet>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
