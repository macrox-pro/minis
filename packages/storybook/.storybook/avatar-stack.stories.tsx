import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar, AvatarStack } from '@macrox-pro/minis'
import { portrait } from '../src/portrait'
import { desc, sizeControl } from '../src/story'

const PHOTOS = [portrait('#2563eb', '#7c3aed'), portrait('#0d9488', '#22d3ee'), portrait('#db2777', '#f59e0b')]

const meta: Meta<typeof AvatarStack> = {
  parameters: {
    docs: {
      description: {
        component:
          'AvatarStack overlaps Avatar children in a row. Each item gets a ring in the background color, `size` and `shape` apply to children that do not set their own, and `max` caps the visible count and adds a `+N` Avatar for the rest.',
      },
    },
  },
  title: 'Display/AvatarStack',
  component: AvatarStack,
  argTypes: {
    size: sizeControl,
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    max: { control: 'number' },
  },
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
  parameters: desc('Three Avatars overlap by a fifth of the avatar size; later items stack above the earlier ones.'),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-space-4">
      <AvatarStack size="sm">
        <Avatar fallback="AG" />
        <Avatar fallback="MK" />
        <Avatar fallback="LS" />
      </AvatarStack>
      <AvatarStack size="md">
        <Avatar fallback="AG" />
        <Avatar fallback="MK" />
        <Avatar fallback="LS" />
      </AvatarStack>
      <AvatarStack size="lg">
        <Avatar fallback="AG" />
        <Avatar fallback="MK" />
        <Avatar fallback="LS" />
      </AvatarStack>
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The overlap grows with the size, so the stack keeps the same proportions.',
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
  parameters: desc(
    '`max={3}` with five children: the first three stay and a trailing Avatar counts the rest as `+2`. Without `max` every child shows.',
  ),
}

export const Square: Story = {
  render: () => (
    <AvatarStack shape="square">
      <Avatar fallback="AG" />
      <Avatar fallback="MK" />
      <Avatar fallback="LS" />
    </AvatarStack>
  ),
  parameters: desc('`shape="square"` rounds every item with the control radius instead of a full circle.'),
}

export const WithImages: Story = {
  render: () => (
    <AvatarStack max={3}>
      <Avatar src={PHOTOS[0]} alt="Ada" />
      <Avatar src={PHOTOS[1]} alt="Mila" />
      <Avatar src={PHOTOS[2]} alt="Leo" />
      <Avatar fallback="NP" />
    </AvatarStack>
  ),
  parameters: desc('Image and fallback Avatars mix in one stack; the overflow counter is a fallback Avatar too.'),
}

export const Single: Story = {
  render: () => (
    <AvatarStack>
      <Avatar fallback="AG" />
    </AvatarStack>
  ),
  parameters: desc('One child: nothing overlaps, the stack renders a single Avatar in its ring.'),
}
