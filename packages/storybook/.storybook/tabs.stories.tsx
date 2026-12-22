import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconActivity, IconHome } from '@tabler/icons-react'

import { Tabs } from '@macrox-pro/minis'

const meta: Meta<typeof Tabs> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tabs is a tablist with roving arrow-key navigation and per-tab panels. Items carry label, icon, content, and disabled; `onValueChange` reports the selected value.',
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
    items: [
      { value: 'overview', label: 'Overview', content: 'Overview panel. Use arrow keys to move.' },
      { value: 'activity', label: 'Activity', content: 'Activity panel.' },
    ],
  },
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
    ],
  },
}
