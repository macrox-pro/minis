import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Avatar } from './avatar'
import { Banner } from './banner'
import { Button } from './button'

function DismissibleBanner() {
  const [open, setOpen] = useState(true)
  if (!open) return <Button onClick={() => setOpen(true)}>Show banner</Button>
  return <Banner header="Notice" description="Close dismisses this banner." onClose={() => setOpen(false)} />
}

const meta: Meta<typeof Banner> = {
  title: 'Display/Banner',
  component: Banner,
  argTypes: {
    variant: { control: 'inline-radio', options: ['promo', 'content'] },
  },
}

export default meta

type Story = StoryObj<typeof Banner>

export const Content: Story = {
  args: {
    variant: 'content',
    before: <Avatar>AG</Avatar>,
    header: 'Weekly plan',
    subheader: 'Monday',
    description: 'Content banner with heading, description, and an action.',
    children: <Button size="sm">Open</Button>,
  },
}

export const Promo: Story = {
  args: {
    variant: 'promo',
    header: 'Upgrade',
    description: 'Promo message with a call to action.',
    children: <Button size="sm">See plans</Button>,
  },
}

export const Dismissible: Story = {
  render: () => <DismissibleBanner />,
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground', children: 'Banner' } }
