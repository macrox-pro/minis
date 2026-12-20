import type { Meta, StoryObj } from '@storybook/react-vite'

import { IconButton } from './icon-button'

const meta: Meta<typeof IconButton> = {
  title: 'Actions/IconButton',
  component: IconButton,
  args: { children: '★', 'aria-label': 'Favorite' },
}

export default meta

type Story = StoryObj<typeof IconButton>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true } }
