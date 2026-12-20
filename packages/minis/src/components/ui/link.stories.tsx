import type { Meta, StoryObj } from '@storybook/react-vite'

import { Link } from './link'

const meta: Meta<typeof Link> = {
  title: 'Navigation/Link',
  component: Link,
  args: { children: 'Docs', href: '#docs' },
}

export default meta

type Story = StoryObj<typeof Link>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const External: Story = { args: { href: 'https://example.com', children: 'Example' } }
