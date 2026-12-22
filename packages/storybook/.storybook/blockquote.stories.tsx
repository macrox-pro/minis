import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconQuote } from '@tabler/icons-react'

import { Blockquote, Prose } from '@macrox-pro/minis'

const meta: Meta<typeof Blockquote> = {
  parameters: {
    docs: {
      description: {
        component:
          'Blockquote is a quoted block on a native blockquote: an accent rail on the start edge, a translucent secondary fill, a quote icon in the top corner, and an optional `cite` footer. The `icon` slot replaces the built-in icon.',
      },
    },
  },
  title: 'Typography/Blockquote',
  component: Blockquote,
  args: {
    children: 'A short quotation that keeps the source readable.',
    cite: 'Catalog review',
  },
  argTypes: {
    cite: { control: 'text' },
    icon: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Blockquote>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'A quotation with its source: the accent rail on the left, the built-in quote icon in the top corner, and the `cite` text as a muted caption footer.',
  ),
}

export const WithoutCite: Story = {
  args: { cite: undefined },
  parameters: desc('Without `cite` no footer renders; the quote alone stays in the block.'),
}

export const WithIcon: Story = {
  args: {
    icon: <IconQuote aria-hidden="true" className="size-icon-sm" />,
    cite: 'Catalog review',
    children: 'A short quotation that keeps the source readable.',
  },
  parameters: desc('The `icon` slot replaces the built-in quote mark with any node, here an icon from the icon set.'),
}

export const LongQuote: Story = {
  args: {
    cite: 'Engineering handbook, chapter two',
    className: 'max-w-md',
    children:
      'A layout switches at a width breakpoint so the same tree serves a phone and a desktop window. Read the width mode from the layout component, never from the platform, and keep the switch inside the slot that changes.',
  },
  parameters: desc('A long quotation wraps inside the block; the rail and the fill follow the full height.'),
}

export const InProse: Story = {
  render: () => (
    <Prose className="max-w-md">
      <h2>Why width</h2>
      <p>The layout principle is locked to in-flow CSS and width-based adaptivity.</p>
      <Blockquote cite="Layout principle">
        Read the viewport width, never the platform. A layout switches at a width breakpoint.
      </Blockquote>
      <p>The quote takes one slot in the column rhythm.</p>
    </Prose>
  ),
  parameters: desc('A Blockquote between paragraphs inside Prose.'),
}
