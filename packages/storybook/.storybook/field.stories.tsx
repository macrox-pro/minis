import type { Meta, StoryObj } from '@storybook/react-vite'

import { Checkbox, Field, Input, Label, Radio, Stack, Switch, Textarea } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Field> = {
  parameters: {
    docs: {
      description: {
        component:
          'Field associates a label, description, and error with its single control child. Orientation controls layout. Horizontal labels use regular text and vertical labels use semibold text. The label points at the control id.',
      },
    },
  },
  title: 'Forms/Field',
  component: Field,
}

export default meta

type Story = StoryObj<typeof Field>

export const Default: Story = {
  args: {
    label: 'Email',
    description: 'Used for account notices.',
    children: <Input name="email" placeholder="you@example.com" />,
  },
  parameters: desc(
    'Label above the control and a description under it. `Field` generates the control id, points the label at it, and wires `aria-describedby`.',
  ),
}

export const LabelOnly: Story = {
  args: {
    label: 'Email',
    children: <Input name="email" placeholder="you@example.com" />,
  },
  parameters: desc('Only a label: no description or error text is rendered and `aria-describedby` stays unset.'),
}

export const Error: Story = {
  args: {
    label: 'Email',
    error: 'Enter a valid email.',
    children: <Input name="email" placeholder="you@example.com" defaultValue="ada@example" />,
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
    children: <Input name="email" placeholder="you@example.com" defaultValue="ada@example" />,
  },
  parameters: desc(
    'Description and error can both be present: both texts render and `aria-describedby` lists both ids.',
  ),
}

export const Checkers: Story = {
  render: () => (
    <Stack gap="sm">
      <Field orientation="horizontal" label="Subscribe" description="A monthly digest, no spam.">
        <Checkbox name="subscribe" />
      </Field>
      <Field orientation="horizontal" label="Pro plan" error="This plan is unavailable in your region.">
        <Radio name="plan" value="pro" />
      </Field>
      <Field orientation="horizontal" label="Notifications" description="Push, email, or both.">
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
        <Input name="email" placeholder="you@example.com" />
      </Field>
      <Field label="Email" description="Used for account notices.">
        <Input name="email" placeholder="you@example.com" />
      </Field>
      <Field label="Email" error="Enter a valid email.">
        <Input name="email" placeholder="you@example.com" aria-invalid />
      </Field>
      <Field label="Notes" description="Visible to the warehouse team.">
        <Textarea name="notes" placeholder="Please include a gift receipt." />
      </Field>
      <Field orientation="horizontal" label="Subscribe" error="Required.">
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
      <Textarea name="notes" placeholder="Please include a gift receipt." />
    </Field>
  ),
  parameters: desc('Any single control works as the child: here a Textarea with a label and a description.'),
}

export const Composed: Story = {
  render: () => (
    <Field orientation="horizontal">
      <Checkbox id="composed-subscribe" />
      <Label htmlFor="composed-subscribe">Subscribe to updates</Label>
    </Field>
  ),
  parameters: desc('Compose a native Label and control with an explicit id and htmlFor.'),
}

export const Responsive: Story = {
  render: () => (
    <div className="grid w-full max-w-3xl gap-space-4 md:grid-cols-2">
      <Field label="Email address" description="We send account notifications to this address.">
        <Input type="email" placeholder="you@example.com" />
      </Field>
      <Field orientation="horizontal" label="Subscribe to product updates and monthly release announcements">
        <Checkbox />
      </Field>
    </div>
  ),
  parameters: desc(
    'Resize the canvas to compare the stacked and two-column layout. Long labels wrap within their column.',
  ),
}
