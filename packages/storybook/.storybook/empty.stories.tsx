import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconInbox, IconSearch } from '@tabler/icons-react'

import { Button, Empty } from '@macrox-pro/minis'

const meta: Meta<typeof Empty> = {
  parameters: {
    docs: {
      description: {
        component:
          'Empty is the empty-state block: a centered column with an icon slot, a title, a description, and an action. The icon and the copy render muted and the title keeps the foreground color.',
      },
    },
  },
  title: 'Feedback/Empty',
  component: Empty,
  argTypes: {
    before: { control: false },
    title: { control: 'text' },
    description: { control: 'text' },
    children: { control: false },
    action: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Empty>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    title: 'Nothing here',
    description: 'New items will show up in this list.',
    action: <Button size="sm">Refresh</Button>,
  },
  parameters: desc('Title, description, and action without an icon: the smallest complete empty state.'),
}

export const WithIcon: Story = {
  args: {
    before: <IconInbox aria-hidden="true" />,
    title: 'Nothing here',
    description: 'New items will show up in this list.',
    action: <Button size="sm">Refresh</Button>,
  },
  parameters: desc(
    'The `before` slot holds the icon; it is sized to the large icon token and drawn in the muted color.',
  ),
}

export const TitleOnly: Story = {
  args: { title: 'No results' },
  parameters: desc('A title alone: no icon, no description, and no action.'),
}

export const WithoutAction: Story = {
  args: {
    before: <IconSearch aria-hidden="true" />,
    title: 'No matches',
    description: 'Try another query or clear the filters.',
  },
  parameters: desc('An icon with title and description but no action, for states the user cannot fix from here.'),
}

export const WithChildren: Story = {
  args: {
    before: <IconInbox aria-hidden="true" />,
    title: 'Nothing here',
    description: 'New items will show up in this list.',
    children: (
      <span className="text-(length:--minis-font-size-caption-2) text-muted-foreground">Last checked just now</span>
    ),
    action: <Button size="sm">Refresh</Button>,
  },
  parameters: desc('Children render between the description and the action for an extra line or node.'),
}

export const AllStates: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-(--minis-space-4)">
      <Empty className="rounded-surface bg-surface" title="Title only" />
      <Empty
        className="rounded-surface bg-surface"
        title="Title and description"
        description="A longer description explains what will appear here later."
      />
      <Empty
        className="rounded-surface bg-surface"
        before={<IconInbox aria-hidden="true" />}
        title="With icon"
        description="Icon, title, and description."
      />
      <Empty
        className="rounded-surface bg-surface"
        before={<IconSearch aria-hidden="true" />}
        title="Full"
        description="Icon, title, description, and action."
        action={<Button size="sm">Refresh</Button>}
      />
    </div>
  ),
  parameters: desc(
    'Every state in one place: title only, title with description, with an icon, and the full set with an action. The rounded surface is the story canvas.',
  ),
}
