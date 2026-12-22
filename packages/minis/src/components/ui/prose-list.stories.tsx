import type { Meta, StoryObj } from '@storybook/react-vite'

import { ProseList } from './prose-list'

const meta: Meta<typeof ProseList> = {
  parameters: {
    docs: {
      description: {
        component: 'ProseList is the article list role for Prose with its own list rhythm and markers.',
      },
    },
  },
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
