import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'
import { AvatarStack } from './avatar-stack'

const meta: Meta<typeof AvatarStack> = {
  title: 'Display/AvatarStack',
  component: AvatarStack,
}

export default meta

type Story = StoryObj<typeof AvatarStack>

export const Default: Story = {
  render: (args) => (
    <AvatarStack {...args}>
      <Avatar fallback="AG" />
      <Avatar fallback="MK" />
      <Avatar fallback="LS" />
    </AvatarStack>
  ),
}

export const Overflow: Story = {
  render: (args) => (
    <AvatarStack {...args} max={3}>
      <Avatar fallback="AG" />
      <Avatar fallback="MK" />
      <Avatar fallback="LS" />
      <Avatar fallback="NP" />
      <Avatar fallback="QR" />
    </AvatarStack>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
