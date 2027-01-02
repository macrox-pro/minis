import type { Meta, StoryObj } from '@storybook/react-vite'
import type { MouseEvent } from 'react'
import { useId, useState } from 'react'
import { IconDotsVertical, IconSettings, IconStar, IconTrash } from '@tabler/icons-react'

import { IconButton, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof IconButton> = {
  parameters: {
    docs: {
      description: {
        component:
          'IconButton supports square or circular shape and secondary or ghost fill at the control sizes. Always pass `aria-label` so the action has an accessible name. It renders a native `button` with `type="button"` by default; pass `href` to render an anchor, or `Component` to choose another root element. Button and anchor roots keep their own native props, events and ref types, and custom `Component` values infer their props.',
      },
    },
  },
  title: 'Actions/IconButton',
  component: IconButton,
  argTypes: {
    size: sizeControl,
    shape: { control: 'inline-radio', options: ['square', 'circle'] },
    variant: { control: 'inline-radio', options: ['secondary', 'ghost'] },
  },
  args: { children: <IconStar aria-hidden="true" />, 'aria-label': 'Favorite' },
}

export default meta

type Story = StoryObj<typeof IconButton>

export const Default: Story = {
  parameters: desc('A star action at the default md size. Use the Controls panel to switch the size.'),
}

export const Sizes: Story = {
  render: () => (
    <Stack direction="row" gap="md" align="center">
      <IconButton size="sm" aria-label="Small">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton size="md" aria-label="Medium">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton size="lg" aria-label="Large">
        <IconStar aria-hidden="true" />
      </IconButton>
    </Stack>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The button is square (`size-control-*`) and the descendant svg follows `size-icon-*`.',
  ),
}

export const Icons: Story = {
  render: () => (
    <Stack direction="row" gap="md" align="center">
      <IconButton aria-label="Settings">
        <IconSettings aria-hidden="true" />
      </IconButton>
      <IconButton aria-label="Delete">
        <IconTrash aria-hidden="true" />
      </IconButton>
      <IconButton aria-label="More">
        <IconDotsVertical aria-hidden="true" />
      </IconButton>
    </Stack>
  ),
  parameters: desc(
    'Any icon works: pass it as `children`. The icon is decorative (`aria-hidden`) and the accessible name comes from `aria-label`.',
  ),
}

export const ShapesAndVariants: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="md">
      <IconButton shape="square" variant="secondary" aria-label="Square secondary">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton shape="circle" variant="secondary" aria-label="Circle secondary">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton shape="square" variant="ghost" aria-label="Square ghost">
        <IconStar aria-hidden="true" />
      </IconButton>
      <IconButton shape="circle" variant="ghost" aria-label="Circle ghost">
        <IconStar aria-hidden="true" />
      </IconButton>
    </Stack>
  ),
  parameters: desc(
    'Shape and fill are independent choices. The default is the square secondary control; circle rounds the control and ghost removes the fill while keeping its secondary hover treatment.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  parameters: desc('A disabled icon button uses the disabled opacity token and ignores clicks.'),
}

export const Link: Story = {
  render: function LinkStory() {
    const id = useId().replace(/:/g, '')
    const [destination, setDestination] = useState<'documentation' | 'settings' | null>(null)
    const [activations, setActivations] = useState(0)
    const documentationTarget = `${id}-documentation`
    const settingsTarget = `${id}-settings`

    function preview(next: 'documentation' | 'settings') {
      return (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        setDestination(next)
        setActivations((count) => count + 1)
      }
    }

    function preventMiddleActivation(event: MouseEvent<HTMLAnchorElement>) {
      if (event.button === 1) event.preventDefault()
    }

    const message =
      destination === null
        ? `No preview links activated. ${activations} activations.`
        : `${destination === 'documentation' ? 'Documentation' : 'Settings'} preview activated. ${activations} ${activations === 1 ? 'activation' : 'activations'}. The URL stays in this preview.`

    return (
      <Stack direction="column" align="start" gap="sm" className="max-w-full">
        <Stack direction="row" align="center" gap="sm">
          <IconButton
            href={`#${documentationTarget}`}
            aria-label="Preview documentation link"
            onClick={preview('documentation')}
            onAuxClick={preventMiddleActivation}
          >
            <IconStar aria-hidden="true" />
          </IconButton>
          <IconButton
            Component="a"
            href={`#${settingsTarget}`}
            aria-label="Preview settings link"
            onClick={preview('settings')}
            onAuxClick={preventMiddleActivation}
          >
            <IconSettings aria-hidden="true" />
          </IconButton>
        </Stack>
        <p role="status" aria-live="polite" aria-atomic="true" className="text-size-sm max-w-full">
          {message}
          <span id={documentationTarget} aria-hidden="true" className="sr-only">
            Documentation preview destination
          </span>
          <span id={settingsTarget} aria-hidden="true" className="sr-only">
            Settings preview destination
          </span>
        </p>
      </Stack>
    )
  },
  parameters: desc(
    'These two native icon links are preview controls: their local fragment hrefs stay in this story, ordinary activation including Enter is prevented, and middle-button activation is blocked. The persistent status below reports the destination and activation count without moving focus or changing the URL. The story does not open external pages.',
  ),
}
