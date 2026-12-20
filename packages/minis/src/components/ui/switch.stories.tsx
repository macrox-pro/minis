import type { Meta, StoryObj } from '@storybook/react-vite'

import { Switch } from './switch'

const meta: Meta<typeof Switch> = {
  title: 'Forms/Switch',
  component: Switch,
}

export default meta

type Story = StoryObj<typeof Switch>

export const Default: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Switch {...args} />
      Notifications
    </label>
  ),
}

export const SizeSm: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Switch {...args} size="sm" />
      Small switch
    </label>
  ),
}

export const SizeLg: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Switch {...args} size="lg" />
      Large switch
    </label>
  ),
}

export const Checked: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Switch {...args} defaultChecked />
      Notifications on
    </label>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Switch {...args} disabled />
      Disabled notifications
    </label>
  ),
}
