import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button, Sheet } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Sheet> = {
  parameters: {
    docs: {
      description: {
        component:
          'Sheet is the bottom sheet with the overlay elevation and the shared modal DialogSurface behavior: backdrop press, single Escape, focus trap and return, and scroll lock. Set `dismissible={false}` to keep an important task open until an explicit action.',
      },
    },
  },
  title: 'Overlays/Sheet',
  component: Sheet,
  argTypes: {
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    dismissible: { control: 'boolean' },
    title: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Sheet>

export const Default: Story = {
  args: { title: 'Filters' },
  render: function SheetStory(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open sheet</Button>
        <Sheet {...args} open={open} onOpenChange={setOpen}>
          <p>Sheet content stays usable until dismissed.</p>
          <Button onClick={() => setOpen(false)}>Apply</Button>
        </Sheet>
      </>
    )
  },
  parameters: desc(
    'Controlled with `open` and `onOpenChange`. The sheet slides in from the bottom edge, covers the full width, and respects the safe-area inset.',
  ),
}

export const InitiallyOpen: Story = {
  tags: ['!autodocs'],
  args: { title: 'Uncontrolled' },
  render: function InitiallyOpenStory(args) {
    const [attempt, setAttempt] = useState(0)
    return (
      <>
        <Button onClick={() => setAttempt((value) => value + 1)}>Reopen sheet</Button>
        <Sheet key={attempt} {...args} defaultOpen>
          <p>Opened through `defaultOpen` with no owner state. Close it with Escape or the backdrop.</p>
        </Sheet>
      </>
    )
  },
  parameters: desc(
    '`defaultOpen` opens the sheet on mount. Escape or the backdrop closes it; the button remounts the sheet to open it again.',
  ),
}

export const MobileViewport: Story = {
  args: { title: 'Filters' },
  globals: { viewport: 'mobile2' },
  render: function MobileSheetStory(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open sheet</Button>
        <Sheet {...args} open={open} onOpenChange={setOpen}>
          <p>
            The viewport is locked to a large phone (414 px). The sheet keeps the full width and the bottom safe-area
            padding.
          </p>
          <Button onClick={() => setOpen(false)}>Apply</Button>
        </Sheet>
      </>
    )
  },
  parameters: desc(
    'The same sheet on a phone-width viewport. On the Docs page the story renders responsive; open the Canvas tab to see the locked phone viewport.',
  ),
}

export const ImportantForm: Story = {
  render: function ImportantFormStory() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open required form</Button>
        <Sheet open={open} onOpenChange={setOpen} dismissible={false} title="Payment details">
          <p>Finish the form or choose Cancel. Backdrop, Escape, and host Back do not dismiss it.</p>
          <div className="flex justify-end gap-space-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Continue</Button>
          </div>
        </Sheet>
      </>
    )
  },
  parameters: desc('An explicit Cancel or Continue action closes the non-dismissible sheet.'),
}
