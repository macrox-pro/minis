import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPhoto } from '@tabler/icons-react'

import { Button, Placeholder } from '@macrox-pro/minis'

const meta: Meta<typeof Placeholder> = {
  parameters: {
    docs: {
      description: {
        component: 'Placeholder is a pre-catalog block with header and copy for surfaces under construction.',
      },
    },
  },
  title: 'Feedback/Placeholder',
  component: Placeholder,
}

export default meta

type Story = StoryObj<typeof Placeholder>

export const Default: Story = {
  args: {
    header: 'No saved items',
    description: 'Items you save will appear here.',
    action: <Button size="sm">Browse catalog</Button>,
    children: (
      <svg aria-hidden="true" viewBox="0 0 48 48" className="size-avatar-lg">
        <circle cx="24" cy="24" r="18" fill="currentColor" opacity="0.2" />
      </svg>
    ),
  },
}

export const WithIcon: Story = {
  args: {
    header: 'No saved items',
    description: 'Items you save will appear here.',
    action: <Button size="sm">Browse catalog</Button>,
    children: <IconPhoto aria-hidden="true" className="size-avatar-lg" />,
  },
}
