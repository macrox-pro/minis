import type { Meta, StoryObj } from '@storybook/react-vite'

import { Pagination } from './pagination'

const meta: Meta<typeof Pagination> = {
  title: 'Navigation/Pagination',
  component: Pagination,
}

export default meta

type Story = StoryObj<typeof Pagination>

export const Default: Story = {
  render: (args) => (
    <Pagination {...args}>
      <button type="button">Previous</button>
      <span>1</span>
      <button type="button">Next</button>
    </Pagination>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
