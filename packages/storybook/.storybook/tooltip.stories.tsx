import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button, Tooltip } from '@macrox-pro/minis'
import { desc, placementControl } from '../src/story'

const meta: Meta<typeof Tooltip> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tooltip follows the Floating UI tooltip recipe: it opens on mouse hover and keyboard focus, ignores touch, and closes on trigger click, Escape, and an outside press. The decorative arrow and bubble live in one positioned, animated content surface, so they share opacity, transform and stacking through the final Floating UI placement and the exit motion. `placement` defaults to `top`, `delay` to `0`, and the trigger gains `aria-describedby`.',
      },
    },
  },
  title: 'Overlays/Tooltip',
  component: Tooltip,
  argTypes: {
    trigger: { control: false },
    content: { control: 'text' },
    placement: placementControl,
    delay: {
      control: 'number',
      table: { type: { summary: 'number | { open?: number; close?: number }' } },
    },
    motion: { control: false },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof Tooltip>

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
    <div className="grid grid-cols-2 gap-space-2 sm:grid-cols-3 sm:gap-space-6 sm:p-space-6">
      {placementControl.options.map((placement) => (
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
    'All twelve placements. The decorative arrow points at the trigger from the final side; near a viewport edge `flip` changes sides and `shift` keeps the surface inside.',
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

export const CustomMotion: Story = {
  tags: ['!autodocs'],
  args: {
    trigger: <Button variant="secondary">Hover for slower motion</Button>,
    content: 'Custom enter and exit motion',
    motion: { enter: 300, exit: 480 },
  },
  parameters: desc(
    '`motion` sets per-tooltip enter and exit durations in milliseconds; `0` disables a motion and invalid values fall back to the shared defaults. The arrow stays attached to the bubble because both live in the same animated content wrapper, and reduced motion disables both together.',
  ),
}

export const Controlled: Story = {
  tags: ['!autodocs'],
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
