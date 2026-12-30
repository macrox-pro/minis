import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconActivity, IconHome, IconSettings } from '@tabler/icons-react'
import { useState } from 'react'

import { Tabs } from '@macrox-pro/minis'
import { desc } from '../src/story'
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
          'Tabs is a tablist with roving arrow-key navigation and per-tab panels. Items carry label, icon, content, and disabled; `onValueChange` reports the selected value. Only the selected panel renders, below the tab row. A sliding underline indicator follows the selected tab by default with shared motion (220ms `cubic-bezier(0.32, 0.72, 0, 1)`); `animation` accepts `false`, `0`, or `{ duration, easing }` and respects reduced motion.',
      },
    },
  },
  title: 'Navigation/Tabs',
  component: Tabs,
}

export default meta

type Story = StoryObj<typeof Tabs>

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
  parameters: desc(
    'Each icon uses the small icon size. On a narrow screen the tab row scrolls horizontally while the panel stays in place.',
  ),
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
      <div className="flex max-w-md flex-col gap-space-2">
        <Tabs items={items} value={value} onValueChange={setValue} />
        <p className="m-0 text-muted-foreground">Value: {value}</p>
      </div>
    )
  },
  parameters: desc('Controlled with `value` and `onValueChange`: the owner holds the selected tab.'),
}

export const AnimationOff: Story = {
  args: {
    defaultValue: 'overview',
    items,
    animation: false,
  },
  parameters: desc(
    '`animation={false}` (or `{ duration: 0 }`) makes the selection indicator jump instantly between tabs while preserving focus, ARIA and keyboard behavior.',
  ),
}

export const CustomAnimation: Story = {
  args: {
    defaultValue: 'overview',
    items,
    animation: { duration: 120, easing: 'linear' },
  },
  parameters: desc(
    "`animation={{ duration: 120, easing: 'linear' }}` configures the indicator transition. Invalid durations fall back to 220ms and invalid easing strings to the default curve; reduced motion stays instant.",
  ),
}

export const Rtl: Story = {
  render: () => (
    <div dir="rtl" className="max-w-md">
      <Tabs items={items} defaultValue="overview" />
    </div>
  ),
  parameters: desc(
    'Inside `dir="rtl"` the indicator measures from the inline start (the right edge) and keeps its offset in scroll-content coordinates; focus scroll reveals tabs with direction-aware deltas.',
  ),
}

export const LongLabels: Story = {
  render: () => (
    <div className="w-[20rem] max-w-full">
      <Tabs
        defaultValue="overview"
        items={[
          { value: 'overview', label: 'Overview and summary', content: 'Overview panel.' },
          { value: 'activity', label: 'Recent account activity', content: 'Activity panel.' },
          { value: 'settings', label: 'Notification settings', content: 'Settings panel.' },
        ]}
      />
    </div>
  ),
  parameters: desc(
    'Variable-width labels at a 320px container: the tab row scrolls horizontally, the indicator keeps the selected tab width, and focus moves reveal the tab without detaching the underline.',
  ),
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
