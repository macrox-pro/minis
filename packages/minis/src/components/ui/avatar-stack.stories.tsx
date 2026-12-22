import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'
import { AvatarStack } from './avatar-stack'

/** An inline SVG portrait so the stories need no network image. */
const portrait = (from: string, to: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="38" r="16" fill="rgba(255,255,255,.85)"/><path d="M16 96c0-18 14-30 32-30s32 12 32 30z" fill="rgba(255,255,255,.85)"/></svg>`,
  )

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
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    max: { control: 'number' },
  },
}

export default meta

type Story = StoryObj<typeof AvatarStack>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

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

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-4)">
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
