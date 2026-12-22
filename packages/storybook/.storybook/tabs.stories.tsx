import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconActivity, IconHome, IconSettings } from '@tabler/icons-react'
import { useState } from 'react'

import { Tabs } from '@macrox-pro/minis'
import type { TabsProps } from '@macrox-pro/minis'

type Item = NonNullable<TabsProps['items']>[number]

const items: Item[] = [
  { value: 'overview', label: 'Overview', content: 'Overview panel. Use arrow keys to move.' },
  { value: 'activity', label: 'Activity', content: 'Activity panel.' },
]

const meta: Meta<typeof Tabs> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tabs is a tablist with roving arrow-key navigation and per-tab panels. Items carry label, icon, content, and disabled; `onValueChange` reports the selected value. Only the selected panel renders, below the tab row.',
      },
    },
  },
  title: 'Navigation/Tabs',
  component: Tabs,
}

export default meta

type Story = StoryObj<typeof Tabs>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    defaultValue: 'overview',
    items,
  },
  parameters: desc(
    'Two text tabs with the first selected. The selected tab shows the primary underline and its panel below; ArrowRight, ArrowLeft, Home, and End move the selection.',
  ),
}

export const FirstSelected: Story = {
  args: { items },
  parameters: desc('Without `defaultValue` or `value` the first tab is selected.'),
}

export const WithIcons: Story = {
  args: {
    defaultValue: 'overview',
    items: [
      {
        value: 'overview',
        label: 'Overview',
        icon: <IconHome aria-hidden="true" />,
        content: 'Overview panel. Use arrow keys to move.',
      },
      {
        value: 'activity',
        label: 'Activity',
        icon: <IconActivity aria-hidden="true" />,
        content: 'Activity panel.',
      },
      {
        value: 'settings',
        label: 'Settings',
        icon: <IconSettings aria-hidden="true" />,
        content: 'Settings panel.',
      },
    ],
  },
  parameters: desc('An optional `icon` sits before each label and is sized to the small icon token.'),
}

export const WithDisabled: Story = {
  args: {
    defaultValue: 'overview',
    items: [
      { value: 'overview', label: 'Overview', content: 'Overview panel.' },
      { value: 'activity', label: 'Activity', content: 'Activity panel.', disabled: true },
      { value: 'settings', label: 'Settings', content: 'Settings panel.' },
    ],
  },
  parameters: desc('A `disabled` tab is dimmed and cannot be selected; the arrow keys skip it.'),
}

export const Controlled: Story = {
  render: function ControlledTabs() {
    const [value, setValue] = useState('overview')
    return (
      <div className="flex max-w-md flex-col gap-(--minis-space-2)">
        <Tabs items={items} value={value} onValueChange={setValue} />
        <p className="m-0 text-muted-foreground">Value: {value}</p>
      </div>
    )
  },
  parameters: desc('Controlled with `value` and `onValueChange`: the owner holds the selected tab.'),
}

export const WithoutPanels: Story = {
  args: {
    defaultValue: 'overview',
    items: [
      { value: 'overview', label: 'Overview' },
      { value: 'activity', label: 'Activity' },
    ],
  },
  parameters: desc('Items without `content` still render the tab row; the selected panel stays empty.'),
}
