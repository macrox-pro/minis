import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from '@macrox-pro/minis'
import { portrait } from '../src/portrait'
import { desc, sizeControl } from '../src/story'

const PHOTO = portrait('#2563eb', '#7c3aed')

const meta: Meta<typeof Avatar> = {
  parameters: {
    docs: {
      description: {
        component:
          'Avatar renders an identity image in a circle or a rounded square across three size steps. When `src` is missing or fails to load, the `fallback` node or the children show instead.',
      },
    },
  },
  title: 'Display/Avatar',
  component: Avatar,
  args: { fallback: 'AG' },
  argTypes: {
    size: sizeControl,
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    src: { control: 'text' },
    fallback: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Avatar>

export const Default: Story = {
  parameters: desc(
    'The fallback state: no `src`, so the `fallback` initials render on the secondary fill in a medium circle.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-space-4">
      <Avatar size="sm" src={PHOTO} alt="Small" />
      <Avatar size="md" src={PHOTO} alt="Medium" />
      <Avatar size="lg" src={PHOTO} alt="Large" />
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The fallback text keeps the caption size on every step.',
  ),
}

export const Image: Story = {
  args: { src: PHOTO, alt: 'Profile' },
  parameters: desc(
    'With `src` the image fills the avatar with cover fit and `alt` names it. A failed load switches back to the fallback.',
  ),
}

export const Children: Story = {
  args: { fallback: undefined, children: 'MK' },
  parameters: desc('Without `fallback`, the children render as the fallback content.'),
}

export const Square: Story = {
  args: { shape: 'square' },
  parameters: desc('`shape="square"` uses the control corner radius instead of a full circle.'),
}

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-space-4">
      <div className="flex items-center gap-space-4">
        <Avatar fallback="AG" />
        <Avatar src={PHOTO} alt="Ada" />
        <Avatar shape="square" fallback="MK" />
        <Avatar shape="square" src={PHOTO} alt="Ada" />
        <Avatar aria-label="No fallback" />
      </div>
      <div className="flex items-center gap-space-4">
        <Avatar size="sm" src={PHOTO} alt="Small" />
        <Avatar size="md" src={PHOTO} alt="Medium" />
        <Avatar size="lg" src={PHOTO} alt="Large" />
        <Avatar size="lg" shape="square" fallback="LS" />
      </div>
    </div>
  ),
  parameters: desc(
    'Every state in one place: fallback and image in both shapes, an avatar with no fallback content, and the three sizes. Width and height follow the size token, so the content alone never changes the box.',
  ),
}
