import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox, Field, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Checkbox> = {
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox is a native checkbox with square icon sizing and a four-pixel radius so the mark stays square. Checking scales the check mark from 0% to 100% and transitions the fill and border over 160ms ease-out in CSS only, so toggling mid-animation stays interruptible. Reduced motion disables the transition and forced colors keeps the native check mark. It stays uncontrolled without `checked` and works with `register()`.',
      },
    },
  },
  title: 'Forms/Checkbox',
  component: Checkbox,
  argTypes: { size: sizeControl },
  args: { name: 'subscribe' },
}

export default meta

type Story = StoryObj<typeof Checkbox>

export const Default: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Subscribe to updates">
      <Checkbox {...args} />
    </Field>
  ),
  parameters: desc(
    'An unchecked checkbox inside `Field`: the label sits to the right and toggles the checkbox on click.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Small checkbox">
        <Checkbox size="sm" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Medium checkbox">
        <Checkbox size="md" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Large checkbox">
        <Checkbox size="lg" defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc('Three sizes: `sm`, `md` (default), and `lg`, each a square of the matching icon size.'),
}

export const States: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Unchecked">
        <Checkbox />
      </Field>
      <Field orientation="horizontal" label="Checked">
        <Checkbox defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Disabled">
        <Checkbox disabled />
      </Field>
      <Field orientation="horizontal" label="Disabled and checked">
        <Checkbox disabled defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'All four states: unchecked, checked, disabled, and disabled while checked. Disabled checkboxes use the disabled opacity token and ignore clicks.',
  ),
}

export const Checked: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Already subscribed">
      <Checkbox {...args} defaultChecked />
    </Field>
  ),
  parameters: desc('`defaultChecked` sets the initial state; without `checked` the checkbox stays uncontrolled.'),
}

export const Disabled: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Disabled option">
      <Checkbox {...args} disabled defaultChecked />
    </Field>
  ),
  parameters: desc('A disabled checkbox cannot be toggled by the user; its value still submits with the form.'),
}

export const Motion: Story = {
  render: () => (
    <Stack gap="sm">
      {sizeControl.options.map((size) => (
        <Field key={size} orientation="horizontal" label={`Toggle ${size} checkbox`}>
          <Checkbox size={size} />
        </Field>
      ))}
    </Stack>
  ),
  parameters: desc(
    'Toggle a checkbox to see the CSS-only state motion: the check mark scales from 0% to 100% while the fill and border transition over 160ms ease-out. Re-toggling mid-animation reverses from the current frame. Under `prefers-reduced-motion: reduce` the state changes without motion; in forced colors the native check mark stays visible.',
  ),
}
