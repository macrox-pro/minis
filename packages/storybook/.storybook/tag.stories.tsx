import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconTag, IconX } from '@tabler/icons-react'

import { Tag } from '@macrox-pro/minis'

const meta: Meta<typeof Tag> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tag is a compact chip with control heights and optional before and after slots; the adorned gap follows the size. It renders a span, so it is a label rather than a control.',
      },
    },
  },
  title: 'Display/Tag',
  component: Tag,
  args: { children: 'News' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    before: { control: false },
    after: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Tag>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc('A chip in the default `md` size: control height, a border, the background fill, and caption text.'),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-(--minis-space-3)">
      <Tag size="sm">News</Tag>
      <Tag size="md">News</Tag>
      <Tag size="lg">News</Tag>
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height follows the control size tokens; the text size stays the same.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small size on the small control height.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large size on the large control height.'),
}

export const Before: Story = {
  args: { before: <IconTag aria-hidden="true" />, children: 'News' },
  parameters: desc('The `before` slot holds a leading icon; the gap and the icon size follow the tag size.'),
}

export const After: Story = {
  args: { after: <IconX aria-hidden="true" />, children: 'News' },
  parameters: desc('The `after` slot holds a trailing icon, useful for a chip the caller makes removable.'),
}

export const BeforeAndAfter: Story = {
  args: { before: <IconTag aria-hidden="true" />, after: <IconX aria-hidden="true" />, children: 'News' },
  parameters: desc('Both slots together frame the label.'),
}

export const Group: Story = {
  render: () => (
    <div className="flex max-w-sm flex-wrap gap-(--minis-space-2)">
      <Tag>News</Tag>
      <Tag size="sm">Draft</Tag>
      <Tag before={<IconTag aria-hidden="true" />} after={<IconX aria-hidden="true" />}>
        Removable
      </Tag>
      <Tag size="lg">Long label that keeps the chip height</Tag>
    </div>
  ),
  parameters: desc(
    'Several tags in a wrapping row: mixed sizes, an adorned chip, and a long label that widens the chip without changing its height.',
  ),
}
