import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from './badge'
import { Cell } from './cell'

const meta: Meta<typeof Badge> = {
  parameters: {
    docs: {
      description: {
        component:
          'Badge is a small count or dot marker with the new and prominent modes. Counts clamp through `max` and render in three sizes; the dot type hides the text.',
      },
    },
  },
  title: 'Display/Badge',
  component: Badge,
  args: { children: 3 },
  argTypes: {
    mode: { control: 'inline-radio', options: ['new', 'prominent'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['count', 'dot'] },
  },
}

export default meta

type Story = StoryObj<typeof Badge>

export const Default: Story = {}

export const Prominent: Story = { args: { mode: 'prominent', children: 8 } }

export const Overflow: Story = { args: { children: 120, max: 99 } }

export const Label: Story = { args: { children: 'New' } }

export const Dot: Story = { args: { type: 'dot', 'aria-label': 'Unread' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const BesideRow: Story = {
  render: () => <Cell after={<Badge mode="prominent">2</Badge>}>Notifications</Cell>,
}
