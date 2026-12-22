import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconBell } from '@tabler/icons-react'

import { Avatar, Banner, Button } from '@macrox-pro/minis'

function DismissibleBanner() {
  const [open, setOpen] = useState(true)
  if (!open) return <Button onClick={() => setOpen(true)}>Show banner</Button>
  return <Banner header="Notice" description="Close dismisses this banner." onClose={() => setOpen(false)} />
}

const meta: Meta<typeof Banner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Banner is a promo or content strip with before, header, subheader, and description slots. `onClose` renders an icon button named Close, and the `background` slot layers behind the content.',
      },
    },
  },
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

export const WithIcon: Story = {
  args: {
    variant: 'promo',
    before: <IconBell aria-hidden="true" className="size-icon-lg" />,
    header: 'Upgrade',
    description: 'Promo message with a call to action.',
    children: <Button size="sm">See plans</Button>,
  },
}
