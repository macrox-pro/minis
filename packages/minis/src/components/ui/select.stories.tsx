import type { Meta, StoryObj } from '@storybook/react-vite'

import { Select } from './select'

const meta: Meta<typeof Select> = {
  title: 'Forms/Select',
  component: Select,
  args: { 'aria-label': 'City', name: 'city', defaultValue: 'msk' },
  render: (args) => (
    <Select {...args}>
      <option value="msk">Moscow</option>
      <option value="spb">Petersburg</option>
    </Select>
  ),
}

export default meta

type Story = StoryObj<typeof Select>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true } }
