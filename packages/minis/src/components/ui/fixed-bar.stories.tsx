import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { FixedBar } from './fixed-bar'

const meta: Meta<typeof FixedBar> = {
  title: 'Layout/FixedBar',
  component: FixedBar,
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom'] },
    position: { control: 'inline-radio', options: ['sticky', 'fixed'] },
  },
}

export default meta

type Story = StoryObj<typeof FixedBar>

export const Default: Story = {
  render: (args) => (
    <div className="flex h-64 flex-col overflow-auto rounded-surface border border-border">
      <div className="flex-1 p-4">Scrollable content above the bar.</div>
      <FixedBar {...args}>
        <div className="p-3">
          <Button>Continue</Button>
        </div>
      </FixedBar>
    </div>
  ),
}

export const Top: Story = {
  render: (args) => (
    <div className="flex h-64 flex-col overflow-auto rounded-surface border border-border">
      <FixedBar {...args} side="top">
        <div className="p-3">Header bar</div>
      </FixedBar>
      <div className="flex-1 p-4">Scrollable content below the bar.</div>
    </div>
  ),
}

export const Unfilled: Story = { ...Default, args: { filled: false } }

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
