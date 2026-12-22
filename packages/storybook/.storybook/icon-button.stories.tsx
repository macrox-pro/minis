import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconDotsVertical, IconSettings, IconStar, IconTrash } from '@tabler/icons-react'

import { IconButton } from '@macrox-pro/minis'

const meta: Meta<typeof IconButton> = {
  parameters: {
    docs: {
      description: {
        component:
          'IconButton is a square icon-only button with the secondary fill and control sizes. Always pass `aria-label` so the action has an accessible name.',
      },
    },
  },
  title: 'Actions/IconButton',
  component: IconButton,
  args: { children: <IconStar aria-hidden="true" />, 'aria-label': 'Favorite' },
}

export default meta

type Story = StoryObj<typeof IconButton>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc('A star action at the default md size. Use the Controls panel to switch the size.'),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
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
    <div className="flex items-center gap-3">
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
