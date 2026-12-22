import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconBell } from '@tabler/icons-react'
import { useState } from 'react'

import { Avatar, Banner, Button, Subheadline, Text, Title } from '@macrox-pro/minis'

function DismissibleBanner() {
  const [open, setOpen] = useState(true)
  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show banner
      </Button>
    )
  }
  return (
    <Banner
      className="max-w-md"
      header={<Title>Notice</Title>}
      description={<Text className="text-muted-foreground">Close dismisses this banner.</Text>}
      onClose={() => setOpen(false)}
    />
  )
}

const meta: Meta<typeof Banner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Banner is a promo or content strip with before, header, subheader, and description slots and caller-provided actions as children. The slots are unstyled, so the copy comes from the typography components. `onClose` renders an icon button named Close, and the `background` slot layers behind the content.',
      },
    },
  },
  title: 'Display/Banner',
  component: Banner,
  argTypes: {
    variant: { control: 'inline-radio', options: ['promo', 'content'] },
    before: { control: false },
    header: { control: false },
    subheader: { control: false },
    description: { control: false },
    background: { control: false },
    onClose: { control: false },
    children: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Banner>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Content: Story = {
  args: {
    variant: 'content',
    className: 'max-w-md',
    before: <Avatar>AG</Avatar>,
    header: <Title>Weekly plan</Title>,
    subheader: <Subheadline className="text-muted-foreground">Monday</Subheadline>,
    description: (
      <Text className="text-muted-foreground">Content banner with heading, description, and an action.</Text>
    ),
    children: (
      <div>
        <Button size="sm">Open</Button>
      </div>
    ),
  },
  parameters: desc(
    'The default `content` variant: surface fill with every slot filled. A leading Avatar, a title, a muted subheadline, a description, and an action Button passed as children.',
  ),
}

export const Promo: Story = {
  args: {
    variant: 'promo',
    className: 'max-w-md',
    header: <Title>Upgrade</Title>,
    description: <Text className="text-muted-foreground">Promo message with a call to action.</Text>,
    children: (
      <div>
        <Button size="sm">See plans</Button>
      </div>
    ),
  },
  parameters: desc('The `promo` variant fills with the secondary color instead of the surface color.'),
}

export const Dismissible: Story = {
  render: () => <DismissibleBanner />,
  parameters: desc(
    'Passing `onClose` renders an icon button named Close in the top-right corner. The banner does not hide itself: the owner hides it in the handler, as this demo does.',
  ),
}

export const WithIcon: Story = {
  args: {
    variant: 'promo',
    className: 'max-w-md',
    before: <IconBell aria-hidden="true" className="size-icon-lg" />,
    header: <Title>Upgrade</Title>,
    description: <Text className="text-muted-foreground">Promo message with a call to action.</Text>,
    children: (
      <div>
        <Button size="sm">See plans</Button>
      </div>
    ),
  },
  parameters: desc('The `before` slot takes any node: here an icon at the large icon size.'),
}

export const HeaderOnly: Story = {
  args: {
    className: 'max-w-md',
    header: <Title>Session expired</Title>,
    description: <Text className="text-muted-foreground">Sign in again to sync your data.</Text>,
  },
  parameters: desc('Only the header and description: no leading slot, no subheader, and no action.'),
}

export const WithBackground: Story = {
  render: () => (
    <Banner
      className="max-w-md"
      background={
        <div className="size-full bg-[linear-gradient(120deg,var(--color-primary),var(--color-secondary))]" />
      }
    >
      <Title>We need your feedback</Title>
      <Text className="text-muted-foreground">Take a two-minute survey and shape the next release.</Text>
    </Banner>
  ),
  parameters: desc(
    'The `background` slot fills the banner behind the content. Without the header, subheader, and description slots the children render alone.',
  ),
}

export const AllStates: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-(--minis-space-4)">
      <Banner header={<Title>Header only</Title>} />
      <Banner variant="promo" header={<Title>Promo</Title>} onClose={() => {}}>
        <Text className="text-muted-foreground">Promo variant with a close button and no action.</Text>
      </Banner>
      <Banner before={<Avatar size="sm">AG</Avatar>} onClose={() => {}}>
        <Title>All slots</Title>
        <Subheadline className="text-muted-foreground">Subheader</Subheadline>
        <Text className="text-muted-foreground">Description with a close control.</Text>
      </Banner>
    </div>
  ),
  parameters: desc(
    'Every shape in one place: a header-only strip, a dismissible promo strip, and a full strip with a leading slot, subheader, description, and close control.',
  ),
}
