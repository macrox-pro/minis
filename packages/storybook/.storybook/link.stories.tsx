import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconExternalLink, IconFileText } from '@tabler/icons-react'

import { Link } from '@macrox-pro/minis'

const meta: Meta<typeof Link> = {
  parameters: {
    docs: {
      description: {
        component: 'Link is a text link with an optional trailing icon; external URLs open in a new context.',
      },
    },
  },
  title: 'Navigation/Link',
  component: Link,
  args: { children: 'Docs', href: '#docs' },
}

export default meta

type Story = StoryObj<typeof Link>

export const Default: Story = {}

export const External: Story = { args: { href: 'https://example.com', children: 'Example' } }

export const Before: Story = {
  args: { href: '#docs', before: <IconFileText aria-hidden="true" />, children: 'Docs' },
}

export const After: Story = {
  args: {
    href: 'https://example.com',
    after: <IconExternalLink aria-hidden="true" />,
    children: 'Example',
  },
}
