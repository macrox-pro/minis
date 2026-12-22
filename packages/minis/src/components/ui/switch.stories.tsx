import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Field } from './field'
import { Stack } from './stack'
import { Switch } from './switch'

const meta: Meta<typeof Switch> = {
  parameters: {
    docs: {
      description: {
        component:
          'Switch is a native checkbox wearing the kit track. The hidden input owns id, ref, name, and the aria attributes so `register()` works; `onCheckedChange` reports the boolean, and the focus and disabled visuals follow the input.',
      },
    },
  },
  title: 'Forms/Switch',
  component: Switch,
}

export default meta

type Story = StoryObj<typeof Switch>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: (args) => (
    <Field label="Notifications">
      <Switch {...args} />
    </Field>
  ),
  parameters: desc(
    'An off switch inside `Field`: the label sits to the right and the whole row toggles it. The thumb slides with a short motion.',
  ),
}

export const States: Story = {
  render: () => (
    <Stack gap="sm">
      <Field label="Off">
        <Switch />
      </Field>
      <Field label="On">
        <Switch defaultChecked />
      </Field>
      <Field label="Disabled">
        <Switch disabled />
      </Field>
      <Field label="Disabled and on">
        <Switch disabled defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'All four states: off, on, disabled, and disabled while on. On uses the primary fill; disabled uses the disabled opacity token.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      <Field label="Small switch">
        <Switch size="sm" defaultChecked />
      </Field>
      <Field label="Medium switch">
        <Switch size="md" defaultChecked />
      </Field>
      <Field label="Large switch">
        <Switch size="lg" defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Track height and width follow the size step and the track stays wider than it is tall.',
  ),
}

export const Checked: Story = {
  render: (args) => (
    <Field label="Notifications on">
      <Switch {...args} defaultChecked />
    </Field>
  ),
  parameters: desc('`defaultChecked` sets the initial state; without `checked` the switch stays uncontrolled.'),
}

export const Disabled: Story = {
  render: (args) => (
    <Field label="Disabled notifications">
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
        <Field label="Controlled">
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
