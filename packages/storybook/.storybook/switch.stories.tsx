import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck, IconX } from '@tabler/icons-react'
import { useState } from 'react'

import { Field, Stack, Switch } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Switch> = {
  parameters: {
    docs: {
      description: {
        component:
          'Switch is a native checkbox wearing the kit track. The hidden input owns id, ref, name, and the aria attributes; wire the value through `Controller` with `checked` and `onCheckedChange`, and the focus and disabled visuals follow the input. The thumb translates between track ends with token-derived travel per size over 180ms cubic-bezier(0.32, 0.72, 0, 1) while the track color transitions over 150ms; reduced motion disables both and forced colors keeps the track border and thumb visible. Optional `checkedIcon` and `uncheckedIcon` render inside the moving thumb as decorative inert wrappers with size-aware tokens and a reduced-motion-safe opacity/scale swap.',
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
    'An off switch inside `Field`: click the label or the switch to toggle it. The thumb translates between track ends over 180ms while the track color fades over 150ms.',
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

export const StateIcons: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Off with state icons">
        <Switch uncheckedIcon={<IconX aria-hidden="true" />} checkedIcon={<IconCheck aria-hidden="true" />} />
      </Field>
      <Field orientation="horizontal" label="On with state icons">
        <Switch
          defaultChecked
          uncheckedIcon={<IconX aria-hidden="true" />}
          checkedIcon={<IconCheck aria-hidden="true" />}
        />
      </Field>
      <Field orientation="horizontal" label="Disabled with state icons">
        <Switch disabled uncheckedIcon={<IconX aria-hidden="true" />} checkedIcon={<IconCheck aria-hidden="true" />} />
      </Field>
    </Stack>
  ),
  parameters: desc(
    '`checkedIcon` and `uncheckedIcon` sit inside the movable thumb. The active icon is visible through an opacity/scale swap over 180ms ease-out while the inactive wrapper stays hidden; the checked icon uses `text-primary` and the unchecked icon `text-muted-foreground`. Wrappers are decorative (`aria-hidden`, `inert`, `pointer-events-none`), so the native switch name, role and form behavior stay unchanged.',
  ),
}

export const CheckedIconOnly: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Check appears when on">
        <Switch checkedIcon={<IconCheck aria-hidden="true" />} />
      </Field>
      <Field orientation="horizontal" label="Check starts visible">
        <Switch defaultChecked checkedIcon={<IconCheck aria-hidden="true" />} />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'Passing only `checkedIcon` keeps the thumb plain while unchecked and reveals the icon only in the checked state; an unchecked-only icon behaves symmetrically.',
  ),
}

export const IconSizes: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Small icons">
        <Switch
          size="sm"
          defaultChecked
          uncheckedIcon={<IconX aria-hidden="true" />}
          checkedIcon={<IconCheck aria-hidden="true" />}
        />
      </Field>
      <Field orientation="horizontal" label="Medium icons">
        <Switch
          size="md"
          defaultChecked
          uncheckedIcon={<IconX aria-hidden="true" />}
          checkedIcon={<IconCheck aria-hidden="true" />}
        />
      </Field>
      <Field orientation="horizontal" label="Large icons">
        <Switch
          size="lg"
          defaultChecked
          uncheckedIcon={<IconX aria-hidden="true" />}
          checkedIcon={<IconCheck aria-hidden="true" />}
        />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'State icons follow the switch size scale: `sm` uses `size-icon-sm`, `md` uses `size-icon-md`, and `lg` uses `size-icon-lg`, staying centered inside the thumb circle.',
  ),
}

export const Motion: Story = {
  render: () => (
    <Stack gap="sm">
      {sizeControl.options.map((size) => (
        <Field key={size} orientation="horizontal" label={`Toggle ${size} switch`}>
          <Switch size={size} />
        </Field>
      ))}
    </Stack>
  ),
  parameters: desc(
    'Toggle each size: the thumb translates along the track using token-derived travel (`14px`/`18px`/`30px` for `sm`/`md`/`lg` at the default 16px root, symmetric 3px insets) over 180ms cubic-bezier(0.32, 0.72, 0, 1) instead of jumping with `justify-content`, while the track color transitions over 150ms. The `translateX` travel assumes left-to-right layout. Motion stops under `prefers-reduced-motion: reduce` and forced colors keeps the track border and thumb visible.',
  ),
}
