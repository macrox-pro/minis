import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconDotsVertical, IconSettings, IconStar, IconTrash } from '@tabler/icons-react'

import { IconButton } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof IconButton> = {
  parameters: {
    docs: {
      description: {
        component:
          'IconButton is a square icon-only button with the secondary fill, control sizes and pointer cursor. Always pass `aria-label` so the action has an accessible name. It renders a native `button` with `type="button"` by default; pass `href` to render an anchor, or `Component` to choose another root element. Button and anchor roots keep their own native props, events and ref types, and custom `Component` values infer their props.',
      },
    },
  },
  title: 'Actions/IconButton',
  component: IconButton,
  argTypes: { size: sizeControl },
  args: { children: <IconStar aria-hidden="true" />, 'aria-label': 'Favorite' },
}

export default meta

type Story = StoryObj<typeof IconButton>

export const Default: Story = {
  parameters: desc('A star action at the default md size. Use the Controls panel to switch the size.'),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-space-3">
      <IconButton size="sm" aria-label="Small">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton size="md" aria-label="Medium">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton size="lg" aria-label="Large">
        <IconStar aria-hidden="true" />
      </IconButton>
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The button is square (`size-control-*`) and the descendant svg follows `size-icon-*`.',
  ),
}

export const Icons: Story = {
  render: () => (
    <div className="flex items-center gap-space-3">
      <IconButton aria-label="Settings">
        <IconSettings aria-hidden="true" />
      </IconButton>
      <IconButton aria-label="Delete">
        <IconTrash aria-hidden="true" />
      </IconButton>
      <IconButton aria-label="More">
        <IconDotsVertical aria-hidden="true" />
      </IconButton>
    </div>
  ),
  parameters: desc(
    'Any icon works: pass it as `children`. The icon is decorative (`aria-hidden`) and the accessible name comes from `aria-label`.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  parameters: desc('A disabled icon button uses the disabled opacity token and ignores clicks.'),
}

export const Link: Story = {
  render: () => (
    <div className="flex items-center gap-space-3">
      <IconButton href="https://example.com" aria-label="Open site">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton Component="a" href="https://example.com" aria-label="Open settings">
        <IconSettings aria-hidden="true" />
      </IconButton>
    </div>
  ),
  parameters: desc(
    '`href` renders an anchor instead of a button, so icon links need no nested button. `Component="a"` selects the same anchor root explicitly; a disabled anchor is marked `aria-disabled` and still blocks activation.',
  ),
}
