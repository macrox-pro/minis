import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconInfoCircle, IconTruck } from '@tabler/icons-react'
import { useState } from 'react'

import { Accordion } from '@macrox-pro/minis'
import { desc } from '../src/story'
import type { AccordionItem } from '@macrox-pro/minis'

const items: AccordionItem[] = [
  { value: 'details', title: 'Details', content: 'Press a title to expand or collapse the section.' },
  { value: 'shipping', title: 'Shipping', content: 'Second section body.' },
]

const meta: Meta<typeof Accordion> = {
  parameters: {
    docs: {
      description: {
        component:
          'Accordion is a collapsible item set with single or multiple expansion reported through `onValueChange`. Panels share the Collapse markup with region semantics, and the chevron rotates with the state.',
      },
    },
  },
  title: 'Collections/Accordion',
  component: Accordion,
}

export default meta

type Story = StoryObj<typeof Accordion>

export const Default: Story = {
  args: {
    defaultValue: 'details',
    items,
  },
  parameters: desc(
    'Single mode (the default) with the first section open. Press an open title to collapse it; opening another section closes the previous one.',
  ),
}

export const Collapsed: Story = {
  args: { items },
  parameters: desc(
    'Without `defaultValue` every panel starts closed. The first press opens one section and sets `aria-expanded` on its title.',
  ),
}

export const Multiple: Story = {
  args: {
    type: 'multiple',
    defaultValue: ['details', 'shipping'],
    items: [
      { value: 'details', title: 'Details', content: 'Multiple sections can stay open.' },
      { value: 'shipping', title: 'Shipping', content: 'Open this one too.' },
    ],
  },
  parameters: desc(
    '`type="multiple"` takes and reports an array of values: both sections are open here and each title toggles only its own section.',
  ),
}

export const WithIcons: Story = {
  args: {
    defaultValue: 'details',
    items: [
      {
        value: 'details',
        title: 'Details',
        icon: <IconInfoCircle aria-hidden="true" />,
        content: 'Press a title to expand or collapse the section.',
      },
      {
        value: 'shipping',
        title: 'Shipping',
        icon: <IconTruck aria-hidden="true" />,
        content: 'Second section body.',
      },
    ],
  },
  parameters: desc('The optional `icon` sits before the title and is sized to the medium icon token.'),
}

export const WithDisabled: Story = {
  args: {
    defaultValue: 'shipping',
    items: [
      { value: 'details', title: 'Details', content: 'This section is unavailable.', disabled: true },
      { value: 'shipping', title: 'Shipping', content: 'Only the enabled section opens.' },
    ],
  },
  parameters: desc(
    'A `disabled` item renders a disabled title button with the disabled opacity; it cannot be toggled by pointer, Enter, or Space.',
  ),
}

export const Controlled: Story = {
  render: function ControlledAccordion() {
    const [value, setValue] = useState('details')
    return (
      <div className="flex max-w-md flex-col gap-space-2">
        <Accordion items={items} value={value} onValueChange={setValue} />
        <p className="m-0 text-muted-foreground">Value: {JSON.stringify(value)}</p>
      </div>
    )
  },
  parameters: desc(
    'Controlled with `value` and `onValueChange`: the owner holds the open value as a string. Single mode reports a string, while `type="multiple"` narrows the same props to `string[]`.',
  ),
}

export const MultipleControlled: Story = {
  render: function ControlledMultipleAccordion() {
    const [value, setValue] = useState<string[]>(['details'])
    return (
      <div className="flex max-w-md flex-col gap-space-2">
        <Accordion type="multiple" items={items} value={value} onValueChange={setValue} />
        <p className="m-0 text-muted-foreground">Value: {JSON.stringify(value)}</p>
      </div>
    )
  },
  parameters: desc(
    'With `type="multiple"` the controlled value and `onValueChange` narrow to `string[]`; single mode narrows to `string`. Type and state follow the selected mode.',
  ),
}
