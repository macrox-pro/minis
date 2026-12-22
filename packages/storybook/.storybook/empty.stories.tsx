import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconInbox } from '@tabler/icons-react'

import { Button, Empty } from '@macrox-pro/minis'

const meta: Meta<typeof Empty> = {
  parameters: {
    docs: {
      description: {
        component: 'Empty is the empty-state block with icon, header, copy, and action slots on the spacing scale.',
      },
    },
  },
  title: 'Feedback/Empty',
  component: Empty,
}

export default meta

type Story = StoryObj<typeof Empty>

export const Default: Story = {
  args: {
    title: 'Nothing here',
    description: 'New items will show up in this list.',
    action: <Button size="sm">Refresh</Button>,
  },
}

export const WithIcon: Story = {
  args: {
    before: <IconInbox aria-hidden="true" />,
    title: 'Nothing here',
    description: 'New items will show up in this list.',
    action: <Button size="sm">Refresh</Button>,
  },
}
