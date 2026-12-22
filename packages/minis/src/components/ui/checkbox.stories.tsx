import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox } from './checkbox'
import { Field } from './field'
import { Stack } from './stack'

const meta: Meta<typeof Checkbox> = {
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox is a native checkbox with square icon sizing and a four-pixel radius so the mark stays square. It stays uncontrolled without `checked` and works with `register()`.',
      },
    },
  },
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: { name: 'subscribe' },
}

export default meta

type Story = StoryObj<typeof Checkbox>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: (args) => (
    <Field label="Subscribe to updates">
      <Checkbox {...args} />
    </Field>
  ),
  parameters: desc(
    'An unchecked checkbox inside `Field`: the label sits to the right and toggles the checkbox on click.',
  ),
}

export const States: Story = {
  render: () => (
    <Stack gap="sm">
      <Field label="Unchecked">
        <Checkbox />
      </Field>
      <Field label="Checked">
        <Checkbox defaultChecked />
      </Field>
      <Field label="Disabled">
        <Checkbox disabled />
      </Field>
      <Field label="Disabled and checked">
        <Checkbox disabled defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'All four states: unchecked, checked, disabled, and disabled while checked. Disabled checkboxes use the disabled opacity token and ignore clicks.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      <Field label="Small checkbox">
        <Checkbox size="sm" defaultChecked />
      </Field>
      <Field label="Medium checkbox">
        <Checkbox size="md" defaultChecked />
      </Field>
      <Field label="Large checkbox">
        <Checkbox size="lg" defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc('Three sizes: `sm`, `md` (default), and `lg`, each a square of the matching icon size.'),
}

export const Checked: Story = {
  render: (args) => (
    <Field label="Already subscribed">
      <Checkbox {...args} defaultChecked />
    </Field>
  ),
  parameters: desc('`defaultChecked` sets the initial state; without `checked` the checkbox stays uncontrolled.'),
}

export const Disabled: Story = {
  render: (args) => (
    <Field label="Disabled option">
      <Checkbox {...args} disabled defaultChecked />
    </Field>
  ),
  parameters: desc('A disabled checkbox cannot be toggled by the user; its value still submits with the form.'),
}
