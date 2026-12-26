import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Field, Stack, Switch } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Switch> = {
  parameters: {
    docs: {
      description: {
        component:
          'Switch is a native checkbox wearing the kit track. The hidden input owns id, ref, name, and the aria attributes; wire the value through `Controller` with `checked` and `onCheckedChange`, and the focus and disabled visuals follow the input.',
      },
    },
  },
  title: 'Forms/Switch',
  component: Switch,
  argTypes: { size: sizeControl },
}

export default meta

type Story = StoryObj<typeof Switch>

export const Default: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Notifications">
      <Switch {...args} />
    </Field>
  ),
  parameters: desc(
    'An off switch inside `Field`: click the label or the switch to toggle it. The thumb slides with a short motion.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Small switch">
        <Switch size="sm" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Medium switch">
        <Switch size="md" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Large switch">
        <Switch size="lg" defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Track height and width follow the size step and the track stays wider than it is tall.',
  ),
}

export const States: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Off">
        <Switch />
      </Field>
      <Field orientation="horizontal" label="On">
        <Switch defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Disabled">
        <Switch disabled />
      </Field>
      <Field orientation="horizontal" label="Disabled and on">
        <Switch disabled defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'All four states: off, on, disabled, and disabled while on. On uses the primary fill; disabled uses the disabled opacity token.',
  ),
}

export const Checked: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Notifications on">
      <Switch {...args} defaultChecked />
    </Field>
  ),
  parameters: desc('`defaultChecked` sets the initial state; without `checked` the switch stays uncontrolled.'),
}

export const Disabled: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Disabled notifications">
      <Switch {...args} disabled />
    </Field>
  ),
  parameters: desc('A disabled switch dims its track and cannot be toggled.'),
}

export const Controlled: Story = {
  render: function ControlledSwitch() {
    const [checked, setChecked] = useState(false)
    return (
      <Stack gap="sm">
        <Field orientation="horizontal" label="Controlled">
          <Switch checked={checked} onCheckedChange={setChecked} />
        </Field>
        <p className="m-0 text-muted-foreground">Value: {String(checked)}</p>
      </Stack>
    )
  },
  parameters: desc(
    'Controlled with `checked` and `onCheckedChange`: the owner holds the state and the callback reports the next boolean.',
  ),
}
