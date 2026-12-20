import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox } from './checkbox'

const meta: Meta<typeof Checkbox> = {
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: { name: 'subscribe' },
}

export default meta

type Story = StoryObj<typeof Checkbox>

export const Default: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Checkbox {...args} />
      Subscribe to updates
    </label>
  ),
}

export const CustomClass: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Checkbox {...args} className="text-muted-foreground" />
      Custom class
    </label>
  ),
}

export const SizeSm: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Checkbox {...args} size="sm" />
      Small checkbox
    </label>
  ),
}

export const SizeLg: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Checkbox {...args} size="lg" />
      Large checkbox
    </label>
  ),
}

export const Checked: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Checkbox {...args} defaultChecked />
      Already subscribed
    </label>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Checkbox {...args} disabled defaultChecked />
      Disabled option
    </label>
  ),
}
