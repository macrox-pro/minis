import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMapPin } from '@tabler/icons-react'

import { Select } from '@macrox-pro/minis'

const meta: Meta<typeof Select> = {
  parameters: {
    docs: {
      description: {
        component:
          'Select is the native select with the shared field look and sizes. It keeps the focusable ref and takes `before` and `after` adornments.',
      },
    },
  },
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

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true } }

export const Before: Story = {
  args: {
    'aria-label': 'City',
    name: 'city',
    defaultValue: 'msk',
    before: <IconMapPin aria-hidden="true" />,
  },
  render: (args) => (
    <Select {...args}>
      <option value="msk">Moscow</option>
      <option value="spb">Petersburg</option>
    </Select>
  ),
}
