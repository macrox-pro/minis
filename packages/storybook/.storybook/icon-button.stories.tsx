import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconStar } from '@tabler/icons-react'

import { IconButton } from '@macrox-pro/minis'

const meta: Meta<typeof IconButton> = {
  parameters: {
    docs: {
      description: {
        component: 'IconButton is a square icon-only button with the secondary fill and control sizes.',
      },
    },
  },
  title: 'Actions/IconButton',
  component: IconButton,
  args: { children: <IconStar aria-hidden="true" />, 'aria-label': 'Favorite' },
}

export default meta

type Story = StoryObj<typeof IconButton>

export const Default: Story = {}

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true } }
