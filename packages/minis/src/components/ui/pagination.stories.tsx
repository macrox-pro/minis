import type { Meta, StoryObj } from '@storybook/react-vite'

import { Pagination } from './pagination'

const meta: Meta<typeof Pagination> = {
  title: 'Navigation/Pagination',
  component: Pagination,
  args: { children: '1' },
}

export default meta

type Story = StoryObj<typeof Pagination>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
