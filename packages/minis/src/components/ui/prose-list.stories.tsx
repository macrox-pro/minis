import type { Meta, StoryObj } from '@storybook/react-vite'

import { Prose } from './prose'
import { ProseList } from './prose-list'

const meta: Meta<typeof ProseList> = {
  parameters: {
    docs: {
      description: {
        component:
          'ProseList is the article list role for Prose: a ul with disc markers, or an ol with numbers through `ordered`. It sets its own rhythm with the body text size and a small margin on each item.',
      },
    },
  },
  title: 'Typography/ProseList',
  component: ProseList,
  argTypes: {
    ordered: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof ProseList>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Unordered: Story = {
  render: (args) => (
    <ProseList {...args}>
      <li>First article item</li>
      <li>Second article item</li>
    </ProseList>
  ),
  parameters: desc('The default: a `ul` with disc markers.'),
}

export const Ordered: Story = {
  args: { ordered: true },
  render: (args) => (
    <ProseList {...args}>
      <li>Step one</li>
      <li>Step two</li>
    </ProseList>
  ),
  parameters: desc('`ordered` renders an `ol` with numbers instead of disc markers.'),
}

export const LongItems: Story = {
  render: () => (
    <ProseList className="max-w-sm">
      <li>
        An item long enough to wrap onto a second line, with the wrapped lines aligned to the text and not to the
        marker.
      </li>
      <li>A short item.</li>
      <li>
        Another long item that wraps as well, so the small vertical margin between the items is visible next to the line
        height inside an item.
      </li>
    </ProseList>
  ),
  parameters: desc('Wrapped items keep their lines aligned to the text; the item margin separates the items.'),
}

export const InProse: Story = {
  render: () => (
    <Prose className="max-w-md">
      <h2>Checklist</h2>
      <ProseList>
        <li>Provider at the root</li>
        <li>Tokens loaded once</li>
      </ProseList>
      <ProseList ordered>
        <li>Install</li>
        <li>Import</li>
        <li>Compose</li>
      </ProseList>
    </Prose>
  ),
  parameters: desc('Both lists inside Prose: each list is one block in the column rhythm.'),
}
