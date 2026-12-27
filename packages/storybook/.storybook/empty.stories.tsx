import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconInbox, IconSearch } from '@tabler/icons-react'

import { Button, Caption, Empty, Surface } from '@macrox-pro/minis'
import { desc } from '../src/story'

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
      <Caption level="2" className="text-muted-foreground">
        Last checked just now
      </Caption>
    ),
    action: <Button size="sm">Refresh</Button>,
  },
  parameters: desc('Children render between the description and the action for an extra line or node.'),
}

export const AllStates: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-space-4">
      <Surface className="border-0">
        <Empty title="Title only" />
      </Surface>
      <Surface className="border-0">
        <Empty title="Title and description" description="A longer description explains what will appear here later." />
      </Surface>
      <Surface className="border-0">
        <Empty
          before={<IconInbox aria-hidden="true" />}
          title="With icon"
          description="Icon, title, and description."
        />
      </Surface>
      <Surface className="border-0">
        <Empty
          before={<IconSearch aria-hidden="true" />}
          title="Full"
          description="Icon, title, description, and action."
          action={<Button size="sm">Refresh</Button>}
        />
      </Surface>
    </div>
  ),
  parameters: desc(
    'Every state in one place: title only, title with description, with an icon, and the full set with an action. The rounded surface is the story canvas.',
  ),
}
