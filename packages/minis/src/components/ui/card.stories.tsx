import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Card } from './card'
import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="320" height="160" fill="#2563eb"/></svg>',
  )

const meta: Meta<typeof Card> = {
  title: 'Display/Card',
  component: Card,
  argTypes: {
    variant: { control: 'inline-radio', options: ['surface', 'outlined', 'elevated', 'subtle'] },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
  },
}

export default meta

type Story = StoryObj<typeof Card>

export const Default: Story = {
  args: {
    className: 'max-w-sm',
    header: 'Card title',
    body: 'Card body copy for Storybook review.',
    footer: <Button size="sm">Action</Button>,
  },
}

export const Outlined: Story = { ...Default, args: { ...Default.args, variant: 'outlined' } }

export const Elevated: Story = { ...Default, args: { ...Default.args, variant: 'elevated' } }

export const Subtle: Story = { ...Default, args: { ...Default.args, variant: 'subtle' } }

export const WithMedia: Story = {
  args: {
    padding: 'none',
    className: 'max-w-sm',
    media: <Image alt="Cover" src={PHOTO} width={320} height={160} />,
    header: <div className="px-4 pt-4">Media card</div>,
    body: <div className="px-4 pb-4">Header, media, body, and footer slots.</div>,
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground', children: 'Card' } }
