import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Sheet } from './sheet'

const meta: Meta<typeof Sheet> = {
  title: 'Overlays/Sheet',
  component: Sheet,
}

export default meta

type Story = StoryObj<typeof Sheet>

export const Default: Story = {
  render: (args) => (
    <Sheet {...args}>
      <h2>Filters</h2>
      <p>In-tree sheet surface.</p>
      <Button>Apply</Button>
    </Sheet>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
