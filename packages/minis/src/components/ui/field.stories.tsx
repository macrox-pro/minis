import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox } from './checkbox'
import { Field } from './field'
import { Input } from './input'
import { Radio } from './radio'
import { Stack } from './stack'
import { Switch } from './switch'
import { Textarea } from './textarea'

const meta: Meta<typeof Field> = {
  parameters: {
    docs: {
      description: {
        component:
          'Field associates a label, description, and error with its single control child. Checkbox, Radio, and Switch render their copy to the right; the label carries the subheadline typography and points at the control id.',
      },
    },
  },
  title: 'Forms/Field',
  component: Field,
}

export default meta

type Story = StoryObj<typeof Field>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    label: 'Email',
    description: 'Used for account notices.',
    children: <Input name="email" placeholder="Email" />,
  },
  parameters: desc(
    'Label above the control and a description under it. `Field` generates the control id, points the label at it, and wires `aria-describedby`.',
  ),
}

export const LabelOnly: Story = {
  args: {
    label: 'Email',
    children: <Input name="email" placeholder="Email" />,
  },
  parameters: desc('Only a label: no description or error text is rendered and `aria-describedby` stays unset.'),
}

export const Error: Story = {
  args: {
    label: 'Email',
    error: 'Enter a valid email.',
    children: <Input name="email" placeholder="Email" defaultValue="ada@example" />,
  },
  parameters: desc(
    'An error replaces the description slot position: the message renders in the destructive color, the control gets `aria-invalid`, and `aria-describedby` points at the error.',
  ),
}

export const ErrorWithDescription: Story = {
  args: {
    label: 'Email',
    description: 'Used for account notices.',
    error: 'Enter a valid email.',
    children: <Input name="email" placeholder="Email" defaultValue="ada@example" />,
  },
  parameters: desc(
    'Description and error can both be present: both texts render and `aria-describedby` lists both ids.',
  ),
}

export const Checkers: Story = {
  render: () => (
    <Stack gap="sm">
      <Field label="Subscribe" description="A monthly digest, no spam.">
        <Checkbox name="subscribe" />
      </Field>
      <Field label="Pro plan" error="This plan is unavailable in your region.">
        <Radio name="plan" value="pro" />
      </Field>
      <Field label="Notifications" description="Push, email, or both.">
        <Switch defaultChecked />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'With Checkbox, Radio, or Switch as the child, `Field` puts the control on the left and the label, description, and error in a column on the right.',
  ),
}

export const AllStates: Story = {
  render: () => (
    <Stack gap="md" className="max-w-sm">
      <Field label="Email">
        <Input name="email" placeholder="Email" />
      </Field>
      <Field label="Email" description="Used for account notices.">
        <Input name="email" placeholder="Email" />
      </Field>
      <Field label="Email" error="Enter a valid email.">
        <Input name="email" placeholder="Email" aria-invalid />
      </Field>
      <Field label="Notes" description="Visible to the warehouse team.">
        <Textarea name="notes" placeholder="Notes" />
      </Field>
      <Field label="Subscribe" error="Required.">
        <Checkbox name="subscribe" />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'Every combination in one place: label only, label with description, label with error, a textarea control, and a checker with an error.',
  ),
}

export const WithTextarea: Story = {
  render: () => (
    <Field label="Notes" description="Visible to the warehouse team.">
      <Textarea name="notes" placeholder="Notes" />
    </Field>
  ),
  parameters: desc('Any single control works as the child: here a Textarea with a label and a description.'),
}
