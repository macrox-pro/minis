import type { Meta, StoryObj } from '@storybook/react-vite'

import { Field } from './field'
import { Switch } from './switch'

const meta: Meta<typeof Switch> = {
  title: 'Forms/Switch',
  component: Switch,
}

export default meta

type Story = StoryObj<typeof Switch>

export const Default: Story = {
  render: (args) => (
    <Field label="Notifications">
      <Switch {...args} />
    </Field>
  ),
}

export const SizeSm: Story = {
  render: (args) => (
    <Field label="Small switch">
      <Switch {...args} size="sm" />
    </Field>
  ),
}

export const SizeLg: Story = {
  render: (args) => (
    <Field label="Large switch">
      <Switch {...args} size="lg" />
    </Field>
  ),
}

export const Checked: Story = {
  render: (args) => (
    <Field label="Notifications on">
      <Switch {...args} defaultChecked />
    </Field>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <Field label="Disabled notifications">
      <Switch {...args} disabled />
    </Field>
  ),
}
