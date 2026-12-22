import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'
import { AvatarStack } from './avatar-stack'

const meta: Meta<typeof AvatarStack> = {
  parameters: {
    docs: {
      description: {
        component:
          'AvatarStack overlaps a row or column of Avatar children with a leading counter slot. Stacking direction follows the `direction` prop.',
      },
    },
  },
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
