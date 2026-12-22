import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Popover } from './popover'

/** The twelve Floating UI placements. The exported `Placement` type is a template-literal union that docgen cannot expand, so the list is spelled out here. */
const placements = [
  'top',
  'top-start',
  'top-end',
  'right',
  'right-start',
  'right-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-start',
  'left-end',
] as const

const meta: Meta<typeof Popover> = {
  parameters: {
    docs: {
      description: {
        component:
          'Popover is a click-open surface following the Floating UI popover recipe: it opens on trigger press, closes on Escape and an outside press, and traps focus non-modally. `placement` defaults to `bottom-start`, and the content animates inside the positioned element.',
      },
    },
  },
  title: 'Overlays/Popover',
  component: Popover,
  argTypes: {
    trigger: { control: false },
    placement: {
      control: 'select',
      options: placements,
      table: { type: { summary: placements.map((value) => `'${value}'`).join(' | ') } },
    },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof Popover>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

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
      <div className="flex flex-col gap-2">
        <p className="m-0 text-(length:--minis-font-size-subheadline-1)">Send a copy of this document.</p>
        <div className="flex gap-2">
          <Button size="sm">Copy link</Button>
          <Button size="sm" variant="ghost">
            Cancel
          </Button>
        </div>
      </div>
    </Popover>
  ),
  parameters: desc('The popover holds any content. Buttons inside stay focusable while the popover is open.'),
}

export const Placements: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-6 p-12">
      {placements.map((placement) => (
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
