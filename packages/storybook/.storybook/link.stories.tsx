import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArrowRight, IconExternalLink, IconFileText } from '@tabler/icons-react'

import { Link, Text } from '@macrox-pro/minis'

const meta: Meta<typeof Link> = {
  parameters: {
    docs: {
      description: {
        component:
          'Link is a text link on a native anchor with optional `before` and `after` slots. It adds the link color, an underline on hover, and a focus ring; target and rel stay with the caller.',
      },
    },
  },
  title: 'Navigation/Link',
  component: Link,
  args: { children: 'Docs', href: '#docs' },
  argTypes: {
    before: { control: false },
    after: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Link>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc('A plain text link: the link color, no underline until hover, and a focus ring for keyboard users.'),
}

export const External: Story = {
  args: { href: 'https://example.com', target: '_blank', rel: 'noreferrer', children: 'Example' },
  parameters: desc('External URLs work because every anchor prop passes through: set `target` and `rel` yourself.'),
}

export const Before: Story = {
  args: { href: '#docs', before: <IconFileText aria-hidden="true" />, children: 'Docs' },
  parameters: desc('The `before` slot holds a leading icon sized to the small icon token.'),
}

export const After: Story = {
  args: {
    href: 'https://example.com',
    after: <IconExternalLink aria-hidden="true" />,
    children: 'Example',
  },
  parameters: desc('The `after` slot holds a trailing icon, here the usual mark for an external destination.'),
}

export const BeforeAndAfter: Story = {
  args: {
    href: '#next',
    before: <IconFileText aria-hidden="true" />,
    after: <IconArrowRight aria-hidden="true" />,
    children: 'Next page',
  },
  parameters: desc('Both slots together: with either slot set the link lays out as an inline row with a gap.'),
}

export const InText: Story = {
  render: () => (
    <Text className="block max-w-md">
      Orders ship within two business days. Read the <Link href="#shipping">shipping policy</Link> or contact{' '}
      <Link href="#support">support</Link> for details.
    </Text>
  ),
  parameters: desc('Links inside body text inherit the line height and show the underline offset on hover.'),
}
