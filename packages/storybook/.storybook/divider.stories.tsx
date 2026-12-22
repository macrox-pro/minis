import type { Meta, StoryObj } from '@storybook/react-vite'

import { Divider, Text } from '@macrox-pro/minis'

const meta: Meta<typeof Divider> = {
  parameters: {
    docs: {
      description: {
        component:
          'Divider is a 1px hairline that separates groups. `orientation` is `horizontal` or `vertical` (default `horizontal`). `decorative` defaults to true and hides the line from the accessibility tree. Set `decorative={false}` to expose a separator; a vertical semantic Divider also sets `aria-orientation="vertical"`.',
      },
    },
  },
  title: 'Display/Divider',
  component: Divider,
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    decorative: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof Divider>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-space-3">
      <Text>Account details stay above the rule.</Text>
      <Divider {...args} />
      <Text>Billing details stay below the rule.</Text>
    </div>
  ),
  parameters: desc('A horizontal Divider between two content blocks. The default line is decorative.'),
}

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className="flex h-16 max-w-sm items-stretch gap-space-3">
      <Text>Inbox</Text>
      <Divider {...args} />
      <Text>Archive</Text>
    </div>
  ),
  parameters: desc(
    'A vertical Divider in a row that already has height. `self-stretch` takes that height; the story does not invent a height token.',
  ),
}

export const DecorativeAndSemantic: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-space-4">
      <div className="flex flex-col gap-space-2">
        <Text>Decorative, hidden from the accessibility tree.</Text>
        <Divider />
        <Text>The default `decorative` value is true.</Text>
      </div>
      <div className="flex flex-col gap-space-2">
        <Text>Semantic separator, announced as a group boundary.</Text>
        <Divider decorative={false} />
        <Text>Set `decorative={false}` to expose `role="separator"`.</Text>
      </div>
    </div>
  ),
  parameters: desc(
    'Decorative and semantic Dividers side by side. Decorative stays `aria-hidden`; semantic uses `role="separator"`.',
  ),
}
