import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMail, IconSearch, IconX } from '@tabler/icons-react'

import { Field, Input } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Input> = {
  parameters: {
    docs: {
      description: {
        component:
          'Input is the native text input with the shared field look and sizes. It keeps the focusable ref, stays uncontrolled without `value`, and takes `before` and `after` adornments inside its padding.',
      },
    },
  },
  title: 'Forms/Input',
  component: Input,
  args: { 'aria-label': 'Email', placeholder: 'you@example.com', type: 'email', name: 'email' },
  argTypes: {
    size: sizeControl,
    before: { control: false },
    after: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Input>

export const Default: Story = {
  parameters: desc(
    'An empty text input at the default md size. Change the size in Controls. See Before and After for adornments.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-space-2">
      <Input aria-label="Email (small)" size="sm" type="email" placeholder="you@example.com" />
      <Input aria-label="Email (medium)" size="md" type="email" placeholder="you@example.com" />
      <Input aria-label="Email (large)" size="lg" type="email" placeholder="you@example.com" />
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height and inline padding follow the size step; the radius stays `rounded-control`.',
  ),
}

export const Filled: Story = {
  args: { defaultValue: 'ada@example.com' },
  parameters: desc(
    'With a value. Without `value` the input is uncontrolled, so `defaultValue` sets the initial content and typing updates it freely.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'ada@example.com' },
  parameters: desc('A disabled input keeps its value, uses the disabled opacity token, and ignores focus and typing.'),
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 'ada@example.com' },
  parameters: desc(
    '`readOnly` keeps the value selectable but not editable. The input keeps full contrast and stays focusable, unlike `disabled`.',
  ),
}

export const Types: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-space-2">
      <Input aria-label="Email" type="email" placeholder="you@example.com" />
      <Input aria-label="Password" type="password" placeholder="Enter your password" />
      <Input aria-label="Quantity" type="number" placeholder="3" />
      <Input aria-label="Search" type="search" placeholder="Find a contact" />
    </div>
  ),
  parameters: desc(
    'Native `type` values pass through: email, password, number, and search keep their platform keyboard and behavior under the kit field look.',
  ),
}

export const Before: Story = {
  args: {
    before: <IconMail aria-hidden="true" />,
  },
  parameters: desc(
    'The `before` slot renders a leading icon inside the padding. The icon is decorative; keep `aria-label` or a `Field` label for the accessible name.',
  ),
}

export const After: Story = {
  args: {
    'aria-label': 'Search',
    name: 'search',
    type: 'search',
    placeholder: 'Find a contact',
    before: <IconSearch aria-hidden="true" />,
    after: <IconX aria-hidden="true" />,
  },
  parameters: desc(
    '`before` and `after` can be combined. The input grows its padding on each adorned side; buttons and links in `after` stay clickable.',
  ),
}

export const WithField: Story = {
  render: () => (
    <Field label="Email" description="We never share your email.">
      <Input type="email" placeholder="you@example.com" />
    </Field>
  ),
  parameters: desc(
    'Inside `Field`: the label sits above the control and is associated with it; description and error text follow the same association through `aria-describedby`.',
  ),
}
