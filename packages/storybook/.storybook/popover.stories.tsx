import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button, Divider, Popover, Stack, Subheadline } from '@macrox-pro/minis'
import { desc, placementControl } from '../src/story'

const meta: Meta<typeof Popover> = {
  parameters: {
    docs: {
      description: {
        component:
          'Popover is a click-open, arrowless surface following the Floating UI popover recipe: it opens on trigger press, closes on Escape and an outside press, and traps focus non-modally. Set `dismissible={false}` to block Escape, outside press, focus-out, and host Back. `placement` defaults to `bottom-start`. The positioning transform stays on the outer node while the inner content surface animates through the shared float lifecycle.',
      },
    },
  },
  title: 'Overlays/Popover',
  component: Popover,
  argTypes: {
    trigger: { control: false },
    placement: placementControl,
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    dismissible: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof Popover>

export const Default: Story = {
  args: {
    trigger: <Button>Open popover</Button>,
    children: 'Popover content. Click outside or press Escape to close.',
  },
  parameters: desc(
    'Opens on a trigger click and closes on a second click, Escape, or a press outside. Focus moves into the content and returns to the trigger on close.',
  ),
}

export const WithActions: Story = {
  render: () => (
    <Popover trigger={<Button variant="outline">Share</Button>}>
      <Stack gap="sm">
        <Subheadline Component="p">Send a copy of this document.</Subheadline>
        <Divider />
        <Stack direction="row" gap="sm">
          <Button size="sm">Copy link</Button>
          <Button size="sm" variant="ghost">
            Cancel
          </Button>
        </Stack>
      </Stack>
    </Popover>
  ),
  parameters: desc('The popover holds any content. Buttons inside stay focusable while the popover is open.'),
}

export const Placements: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-space-2 sm:grid-cols-3 sm:gap-space-6 sm:p-space-6">
      {placementControl.options.map((placement) => (
        <Popover
          key={placement}
          placement={placement}
          trigger={
            <Button variant="outline" size="sm">
              {placement}
            </Button>
          }
        >
          Placement {placement}
        </Popover>
      ))}
    </div>
  ),
  parameters: desc(
    'All twelve placements. The popover anchors to the named side of its trigger; near a viewport edge `flip` moves it and `shift` keeps it inside.',
  ),
}

export const ImportantForm: Story = {
  render: function ImportantFormStory() {
    const [open, setOpen] = useState(false)
    return (
      <Popover
        trigger={<Button variant="outline">Edit access</Button>}
        open={open}
        onOpenChange={setOpen}
        dismissible={false}
      >
        <Stack gap="sm">
          <Subheadline Component="p">Review these access changes before leaving.</Subheadline>
          <Divider />
          <div className="flex justify-end gap-space-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Save
            </Button>
          </div>
        </Stack>
      </Popover>
    )
  },
  parameters: desc('Escape, outside press, focus-out, and host Back are blocked; Save and Cancel close explicitly.'),
}
