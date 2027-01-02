import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'

import { Button, FixedBar, Stack } from '@macrox-pro/minis'
import { desc, previewSafeAreaStyle } from '../src/story'

const meta: Meta<typeof FixedBar> = {
  parameters: {
    docs: {
      description: {
        component:
          'FixedBar pins content to the top or bottom edge, sticky or fixed, with safe-area padding. Filled bars add a border, the header or bottom-bar surface, and the bar shadow; an unfilled bar stays transparent.',
      },
    },
  },
  title: 'Layout/FixedBar',
  component: FixedBar,
  // Story frames preview their own viewport, not a host device: reset the preview Telegram mock's insets locally.
  decorators: [
    (Story) => (
      <div style={previewSafeAreaStyle}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom'] },
    position: { control: 'inline-radio', options: ['sticky', 'fixed'] },
    filled: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof FixedBar>

function Frame({ children }: { children: ReactNode }) {
  return (
    <Stack gap="none" className="h-64 overflow-auto rounded-surface border border-border">
      <ol className="m-0 flex list-none flex-col gap-space-2 p-space-4">
        {Array.from({ length: 12 }, (_, index) => (
          <li key={index} className="rounded-control bg-secondary px-space-3 py-space-2">
            Scrollable row {index + 1}
          </li>
        ))}
      </ol>
      {children}
    </Stack>
  )
}

export const Default: Story = {
  render: (args) => (
    <Frame>
      <FixedBar {...args}>
        <div className="flex justify-end gap-space-2 p-space-3">
          <Button variant="secondary">Cancel</Button>
          <Button>Continue</Button>
        </div>
      </FixedBar>
    </Frame>
  ),
  parameters: desc(
    'The defaults: a filled sticky bar at the bottom. Scroll the frame: the bar stays in view above the list with the bottom-bar surface and the bar shadow.',
  ),
}

export const Top: Story = {
  render: (args) => (
    <Stack gap="none" className="h-64 overflow-auto rounded-surface border border-border">
      <FixedBar {...args} side="top">
        <div className="p-space-3">Header bar</div>
      </FixedBar>
      <ol className="m-0 flex list-none flex-col gap-space-2 p-space-4">
        {Array.from({ length: 12 }, (_, index) => (
          <li key={index} className="rounded-control bg-secondary px-space-3 py-space-2">
            Scrollable row {index + 1}
          </li>
        ))}
      </ol>
    </Stack>
  ),
  parameters: desc('`side="top"` pins the bar to the top edge with the header surface and a bottom border.'),
}

export const Unfilled: Story = {
  render: (args) => (
    <Frame>
      <FixedBar {...args} filled={false}>
        <div className="flex justify-end gap-space-2 p-space-3">
          <Button variant="secondary">Cancel</Button>
          <Button>Continue</Button>
        </div>
      </FixedBar>
    </Frame>
  ),
  parameters: desc('`filled={false}` drops the border, the surface, and the shadow: the content alone stays pinned.'),
}

export const Fixed: Story = {
  render: (args) => (
    <div className="h-80">
      <p className="text-muted-foreground">The bar is pinned to the bottom of the story viewport.</p>
      <FixedBar {...args} position="fixed">
        <div className="flex justify-end gap-space-2 p-space-3">
          <Button variant="secondary">Cancel</Button>
          <Button>Continue</Button>
        </div>
      </FixedBar>
    </div>
  ),
  parameters: desc(
    '`position="fixed"` attaches the bar to the viewport instead of the scrolling container. `sticky` needs a scrolling ancestor; `fixed` does not.',
  ),
}
