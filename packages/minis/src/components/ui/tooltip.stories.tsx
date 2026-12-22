import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Tooltip } from './tooltip'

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

const meta: Meta<typeof Tooltip> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tooltip follows the Floating UI tooltip recipe: it opens on mouse hover and keyboard focus, ignores touch, and closes on trigger click, Escape, and an outside press. `placement` defaults to `top`, `delay` to `0`, and the trigger gains `aria-describedby`.',
      },
    },
  },
  title: 'Overlays/Tooltip',
  component: Tooltip,
  argTypes: {
    trigger: { control: false },
    content: { control: 'text' },
    placement: {
      control: 'select',
      options: placements,
      table: { type: { summary: placements.map((value) => `'${value}'`).join(' | ') } },
    },
    delay: {
      control: 'number',
      table: { type: { summary: 'number | { open?: number; close?: number }' } },
    },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof Tooltip>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    trigger: <Button variant="secondary">Hover or focus</Button>,
    content: 'Tooltip hint',
  },
  parameters: desc(
    'Opens on mouse hover and on keyboard focus, and closes when the pointer leaves, the trigger is clicked, Escape is pressed, or the pointer presses outside. Use the Controls panel to pick the placement.',
  ),
}

export const Placements: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-6 p-12">
      {placements.map((placement) => (
        <Tooltip
          key={placement}
          placement={placement}
          trigger={
            <Button variant="outline" size="sm">
              {placement}
            </Button>
          }
          content={`Placement ${placement}`}
        />
      ))}
    </div>
  ),
  parameters: desc(
    'All twelve placements. Each tooltip points at its trigger from the named side; near a viewport edge the `flip` middleware moves it to the opposite side and `shift` keeps it inside.',
  ),
}

export const Delay: Story = {
  args: {
    trigger: <Button variant="secondary">Hover for 400 ms</Button>,
    content: 'Opened after the delay',
    delay: { open: 400, close: 0 },
  },
  parameters: desc(
    '`delay` takes a number or `{ open, close }` in milliseconds. Here the tooltip opens after 400 ms of hover and closes immediately.',
  ),
}

export const Controlled: Story = {
  render: function ControlledTooltip() {
    return (
      <Tooltip
        open
        trigger={
          <Button variant="secondary" className="pointer-events-none">
            Always open
          </Button>
        }
        content="Controlled with the open prop"
      />
    )
  },
  parameters: desc(
    'With `open` set the tooltip stays controlled: interactions report through `onOpenChange` and the owner decides. This one is pinned open.',
  ),
}
