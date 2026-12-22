import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'

import { Button } from './button'
import { FixedBar } from './fixed-bar'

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
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom'] },
    position: { control: 'inline-radio', options: ['sticky', 'fixed'] },
    filled: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof FixedBar>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-64 flex-col overflow-auto rounded-surface border border-border">
      <ol className="m-0 flex list-none flex-col gap-(--minis-space-2) p-(--minis-space-4)">
        {Array.from({ length: 12 }, (_, index) => (
          <li key={index} className="rounded-control bg-secondary px-(--minis-space-3) py-(--minis-space-2)">
            Scrollable row {index + 1}
          </li>
        ))}
      </ol>
      {children}
    </div>
  )
}

export const Default: Story = {
  render: (args) => (
    <Frame>
      <FixedBar {...args}>
        <div className="flex justify-end gap-(--minis-space-2) p-(--minis-space-3)">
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
    <div className="flex h-64 flex-col overflow-auto rounded-surface border border-border">
      <FixedBar {...args} side="top">
        <div className="p-(--minis-space-3)">Header bar</div>
      </FixedBar>
      <ol className="m-0 flex list-none flex-col gap-(--minis-space-2) p-(--minis-space-4)">
        {Array.from({ length: 12 }, (_, index) => (
          <li key={index} className="rounded-control bg-secondary px-(--minis-space-3) py-(--minis-space-2)">
            Scrollable row {index + 1}
          </li>
        ))}
      </ol>
    </div>
  ),
  parameters: desc('`side="top"` pins the bar to the top edge with the header surface and a bottom border.'),
}

export const Unfilled: Story = {
  render: (args) => (
    <Frame>
      <FixedBar {...args} filled={false}>
        <div className="flex justify-end gap-(--minis-space-2) p-(--minis-space-3)">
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
        <div className="flex justify-end gap-(--minis-space-2) p-(--minis-space-3)">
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
