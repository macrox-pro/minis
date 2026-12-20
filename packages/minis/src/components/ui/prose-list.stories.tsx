import type { Meta, StoryObj } from '@storybook/react-vite'

import { ProseList } from './prose-list'

const meta: Meta<typeof ProseList> = {
  title: 'Typography/ProseList',
  component: ProseList,
}

export default meta

type Story = StoryObj<typeof ProseList>

export const Unordered: Story = {
  render: (args) => (
    <ProseList {...args}>
      <li>First article item</li>
      <li>Second article item</li>
    </ProseList>
  ),
}

export const Ordered: Story = {
  args: { ordered: true },
  render: (args) => (
    <ProseList {...args}>
      <li>Step one</li>
      <li>Step two</li>
    </ProseList>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground', children: <li>Item</li> } }
