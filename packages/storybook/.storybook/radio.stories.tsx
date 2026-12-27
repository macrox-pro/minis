import type { Meta, StoryObj } from '@storybook/react-vite'

import { Field, Radio, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Radio> = {
  parameters: {
    docs: {
      description: {
        component:
          'Radio is a native radio input for caller-owned groups. Selecting scales the center dot from 0% to 100% and transitions the fill and border over 180ms ease-out in CSS only, so changing selection stays interruptible. Reduced motion disables the transition and forced colors keeps the native radio dot. It stays uncontrolled without `checked` and works with `register()`.',
      },
    },
  },
  title: 'Forms/Radio',
  component: Radio,
  argTypes: { size: sizeControl },
  args: { name: 'plan' },
}

export default meta

type Story = StoryObj<typeof Radio>

export const Default: Story = {
  render: (args) => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Free plan">
        <Radio {...args} value="free" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Pro plan">
        <Radio {...args} value="pro" />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'A group of two radios sharing one `name`: picking one clears the other. The caller owns the group; each radio sits in a `Field` so the label toggles it.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Small radio">
        <Radio name="sizes" value="sm" size="sm" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Medium radio">
        <Radio name="sizes" value="md" size="md" />
      </Field>
      <Field orientation="horizontal" label="Large radio">
        <Radio name="sizes" value="lg" size="lg" />
      </Field>
    </Stack>
  ),
  parameters: desc('Three sizes: `sm`, `md` (default), and `lg`, each a circle of the matching icon size.'),
}

export const States: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Unchecked">
        <Radio name="states" value="off" />
      </Field>
      <Field orientation="horizontal" label="Checked">
        <Radio name="states" value="on" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Disabled">
        <Radio name="states-disabled" value="off" disabled />
      </Field>
      <Field orientation="horizontal" label="Disabled and checked">
        <Radio name="states-disabled" value="on" disabled defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'All four states: unchecked, checked, disabled, and disabled while checked. Disabled radios use the disabled opacity token and cannot be picked.',
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <Field orientation="horizontal" label="Disabled plan">
      <Radio {...args} value="free" disabled defaultChecked />
    </Field>
  ),
  parameters: desc('A disabled radio keeps its selection visible and cannot be changed by the user.'),
}

export const Motion: Story = {
  render: () => (
    <Stack gap="sm">
      {sizeControl.options.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-space-4">
          <Field orientation="horizontal" label={`${size} option one`}>
            <Radio name={`motion-${size}`} value="one" size={size} defaultChecked />
          </Field>
          <Field orientation="horizontal" label={`${size} option two`}>
            <Radio name={`motion-${size}`} value="two" size={size} />
          </Field>
        </div>
      ))}
    </Stack>
  ),
  parameters: desc(
    'Switch between the two radios in each size row: the center dot scales from 0% to 100% while the border and fill transition over 180ms ease-out. The transition is CSS-only and interruptible; reduced motion changes selection without motion and forced colors keeps the native radio dot.',
  ),
}
