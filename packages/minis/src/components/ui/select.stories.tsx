import type { Meta, StoryObj } from '@storybook/react-vite'

import { Select } from './select'

const meta: Meta<typeof Select> = {
  title: 'Forms/Select',
  component: Select,
  args: { children: 'One' },
}

export default meta

type Story = StoryObj<typeof Select>

export const Default: Story = {
  render: (args) => (
    <Select {...args}>
      <option>One</option>
    </Select>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
