import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMail, IconSearch, IconX } from '@tabler/icons-react'

import {
  Button,
  DateInput,
  DatePicker,
  Field,
  Input,
  NativeSelect,
  Pagination,
  Select,
  TimeInput,
} from '@macrox-pro/minis'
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
    'Three sizes: `sm`, `md` (default), and `lg`. The control height starts at a size-specific minimum and can grow with content or browser zoom; inline padding follows the size step.',
  ),
}

export const MinimumHeightFloor: Story = {
  render: () => (
    <div className="grid w-full max-w-2xl grid-cols-[4rem_repeat(3,minmax(0,1fr))] items-center gap-space-2">
      <span />
      <span className="text-size-caption-1 leading-caption-1">sm · 32px</span>
      <span className="text-size-caption-1 leading-caption-1">md · 40px</span>
      <span className="text-size-caption-1 leading-caption-1">lg · 48px</span>
      <span className="text-size-caption-1 leading-caption-1">Button</span>
      <Button className="w-full min-w-0 whitespace-normal" size="sm">
        Long action label can wrap with larger text
      </Button>
      <Button className="w-full min-w-0 whitespace-normal" size="md">
        Long action label can wrap with larger text
      </Button>
      <Button className="w-full min-w-0 whitespace-normal" size="lg">
        Long action label can wrap with larger text
      </Button>
      <span className="text-size-caption-1 leading-caption-1">Input</span>
      <Input aria-label="Small input" size="sm" placeholder="Text" />
      <Input aria-label="Medium input" size="md" placeholder="Text" />
      <Input aria-label="Large input" size="lg" placeholder="Text" />
      <span className="text-size-caption-1 leading-caption-1">NativeSelect</span>
      <NativeSelect aria-label="Small native select" size="sm" defaultValue="msk">
        <option value="msk">Moscow</option>
      </NativeSelect>
      <NativeSelect aria-label="Medium native select" size="md" defaultValue="msk">
        <option value="msk">Moscow</option>
      </NativeSelect>
      <NativeSelect aria-label="Large native select" size="lg" defaultValue="msk">
        <option value="msk">Moscow</option>
      </NativeSelect>
      <span className="text-size-caption-1 leading-caption-1">Select</span>
      <Select aria-label="Small select" size="sm" options={[{ value: 'msk', label: 'Moscow' }]} defaultValue="msk" />
      <Select aria-label="Medium select" size="md" options={[{ value: 'msk', label: 'Moscow' }]} defaultValue="msk" />
      <Select aria-label="Large select" size="lg" options={[{ value: 'msk', label: 'Moscow' }]} defaultValue="msk" />
      <span className="text-size-caption-1 leading-caption-1">DateInput</span>
      <DateInput aria-label="Small date input" size="sm" />
      <DateInput aria-label="Medium date input" size="md" />
      <DateInput aria-label="Large date input" size="lg" />
      <span className="text-size-caption-1 leading-caption-1">TimeInput</span>
      <TimeInput aria-label="Small time input" size="sm" />
      <TimeInput aria-label="Medium time input" size="md" />
      <TimeInput aria-label="Large time input" size="lg" />
      <span className="text-size-caption-1 leading-caption-1">DatePicker</span>
      <DatePicker aria-label="Small date picker" size="sm" />
      <DatePicker aria-label="Medium date picker" size="md" />
      <DatePicker aria-label="Large date picker" size="lg" />
      <span className="text-size-caption-1 leading-caption-1">Pagination</span>
      <div className="col-span-3">
        <Pagination aria-label="Pages" pageCount={3} page={1} />
      </div>
    </div>
  ),
  parameters: desc(
    'Button and field controls start at 32px, 40px and 48px for sm, md and lg. Their min-height can grow with larger text or zoom. The Button label can wrap; native inputs and select values stay vertically aligned within each size.',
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
