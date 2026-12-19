import type { Meta, StoryObj } from '@storybook/react-vite'

import { Cell } from './cell'

const meta: Meta<typeof Cell> = {
  title: 'Collections/Cell',
  component: Cell,
  args: { children: 'Cell' },
}

export default meta

type Story = StoryObj<typeof Cell>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
