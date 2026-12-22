import type { Meta, StoryObj } from '@storybook/react-vite'

import { Code } from './code'
import { Prose } from './prose'
import { ProseList } from './prose-list'
import { Subheadline } from './subheadline'
import { Text } from './text'

const meta: Meta<typeof Prose> = {
  parameters: {
    docs: {
      description: {
        component:
          'Prose lays out long-form article blocks with a vertical rhythm: a column with the unit-2 gap at the body text size. Heading and paragraph margins are reset so the gap sets the rhythm; lists, quotes, and code come from the other Typography roles.',
      },
    },
  },
  title: 'Typography/Prose',
  component: Prose,
}

export default meta

type Story = StoryObj<typeof Prose>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: (args) => (
    <Prose {...args}>
      <h1>Article title</h1>
      <p>
        Article body with <Code>inline code</Code>.
      </p>
      <p>A second paragraph for rhythm review.</p>
    </Prose>
  ),
  parameters: desc(
    'A title and two paragraphs. The gap between the blocks comes from Prose; the margins of h1, h2, and p are reset to zero.',
  ),
}

export const WithList: Story = {
  render: () => (
    <Prose className="max-w-md">
      <h2>Before you start</h2>
      <p>The kit asks for three things:</p>
      <ProseList>
        <li>A host bridge from Unibridge.</li>
        <li>The Minis provider at the root.</li>
        <li>Tokens loaded once.</li>
      </ProseList>
      <p>Everything else is optional.</p>
    </Prose>
  ),
  parameters: desc('ProseList sits between paragraphs and keeps the same rhythm.'),
}

export const WithCode: Story = {
  render: () => (
    <Prose className="max-w-md">
      <h2>Install</h2>
      <p>
        Add the package with <Code>yarn add @macrox-pro/minis</Code>.
      </p>
      <Text Component="p" weight="2">
        Then wrap the app in the provider.
      </Text>
    </Prose>
  ),
  parameters: desc('Inline Code and an emphasized Text paragraph inside the same column.'),
}

export const LongForm: Story = {
  render: () => (
    <Prose className="max-w-md">
      <Subheadline className="text-muted-foreground">Guide</Subheadline>
      <h1>Width-based adaptivity</h1>
      <p>
        Minis reads the viewport width, never the platform. A layout switches at a width breakpoint so the same tree
        serves a phone and a desktop window.
      </p>
      <h2>Breakpoints</h2>
      <p>
        Split collapses below the medium width. The menu pane moves to the bottom and the caller decides what it becomes
        there, often a Tabbar.
      </p>
      <ProseList ordered>
        <li>Compose the layout with Split.</li>
        <li>
          Read the width mode through <Code>useSplit()</Code>.
        </li>
        <li>Render the narrow menu inside the same slot.</li>
      </ProseList>
      <h2>Summary</h2>
      <p>One tree, two layouts, no platform checks.</p>
    </Prose>
  ),
  parameters: desc('A longer article with headings, paragraphs, an ordered list, and inline code in one column.'),
}

export const ReadingWidth: Story = {
  args: { className: 'max-w-sm' },
  render: (args) => (
    <Prose {...args}>
      <h1>Reading width</h1>
      <p>
        Prose takes the full width of its parent. A width class on the block keeps long paragraphs at a comfortable
        measure.
      </p>
    </Prose>
  ),
  parameters: desc(
    'Prose is full width by default; the caller sets the measure through a class, here the small width.',
  ),
}
