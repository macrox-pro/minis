import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCalendar, IconLayoutGrid, IconSun } from '@tabler/icons-react'
import { useState } from 'react'

import { SegmentedControl } from '@macrox-pro/minis'

const items = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

const meta: Meta<typeof SegmentedControl> = {
  parameters: {
    docs: {
      description: {
        component:
          'SegmentedControl is a native radio group wearing the segmented look: one visually hidden radio per item, id and ref on the first radio, arrow-key selection through the shared roving handler, and `onValueChange` reporting the value.',
      },
    },
  },
  title: 'Navigation/SegmentedControl',
  component: SegmentedControl,
  argTypes: {
    items: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof SegmentedControl>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    defaultValue: 'day',
    items,
  },
  parameters: desc(
    'Three segments over a secondary track; the selected segment lifts to the background fill. Uncontrolled here through `defaultValue`.',
  ),
}

export const WithIcons: Story = {
  args: {
    defaultValue: 'day',
    items: [
      { value: 'day', label: 'Day', icon: <IconSun aria-hidden="true" /> },
      { value: 'week', label: 'Week', icon: <IconCalendar aria-hidden="true" /> },
      { value: 'month', label: 'Month', icon: <IconLayoutGrid aria-hidden="true" /> },
    ],
  },
  parameters: desc(
    'Each item may carry an `icon`. The icon sits before the label and follows the icon size of the segment.',
  ),
}

export const WithDisabled: Story = {
  args: {
    defaultValue: 'day',
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week', disabled: true },
      { value: 'month', label: 'Month' },
    ],
  },
  parameters: desc(
    'A disabled item cannot be picked, is skipped by the arrow keys, and uses the disabled opacity token.',
  ),
}

export const Controlled: Story = {
  render: function ControlledSegmentedControl() {
    const [value, setValue] = useState('day')
    return (
      <div className="flex flex-col items-start gap-2">
        <SegmentedControl items={items} value={value} onValueChange={setValue} />
        <p className="m-0 text-muted-foreground">Value: {value}</p>
      </div>
    )
  },
  parameters: desc(
    'Controlled with `value` and `onValueChange`. Arrow keys move the selection and the focus; the value below follows each change.',
  ),
}
