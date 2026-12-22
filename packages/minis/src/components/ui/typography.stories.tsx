import type { Meta, StoryObj } from '@storybook/react-vite'

import { Caption } from './caption'
import { Headline } from './headline'
import { LargeTitle } from './large-title'
import { Subheadline } from './subheadline'
import { Text } from './text'
import { Title } from './title'

const ROLES = [
  { name: 'LargeTitle', Component: LargeTitle },
  { name: 'Title', Component: Title },
  { name: 'Headline', Component: Headline },
  { name: 'Subheadline', Component: Subheadline },
  { name: 'Text', Component: Text },
  { name: 'Caption', Component: Caption },
] as const

function HierarchyPreview() {
  return (
    <article className="space-y-2 text-foreground">
      <LargeTitle>Page title</LargeTitle>
      <Title level="1">Title level 1</Title>
      <Title level="2">Title level 2</Title>
      <Title level="3">Title level 3</Title>
      <Headline>Headline</Headline>
      <Subheadline level="1">Subheadline level 1</Subheadline>
      <Subheadline level="2">Subheadline level 2</Subheadline>
      <Text Component="p">Body paragraph text.</Text>
      <Caption level="1">Caption level 1</Caption>
      <Caption level="2">Caption level 2</Caption>
    </article>
  )
}

function WeightsPreview() {
  return (
    <div className="grid gap-4 text-foreground">
      {ROLES.map(({ name, Component }) => (
        <section key={name} className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground">{name}</p>
          <div className="flex flex-col gap-1">
            <Component Component="div" weight="1">
              Weight 1
            </Component>
            <Component Component="div" weight="2">
              Weight 2
            </Component>
            <Component Component="div" weight="3">
              Weight 3
            </Component>
          </div>
        </section>
      ))}
    </div>
  )
}

const meta: Meta = {
  parameters: {
    docs: {
      description: {
        component:
          'The Typography role components map ten type roles onto any element through `Component`: LargeTitle, three Title levels, Headline, two Subheadline levels, Text, and two Caption levels. Every role reads its size and line height from tokens, picks a weight step, and leaves the color to the caller. This overview renders the roles side by side for review.',
      },
    },
  },
  title: 'Typography/Overview',
}

export default meta

type Story = StoryObj

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Hierarchy: Story = {
  render: () => <HierarchyPreview />,
  parameters: desc('Every role at its default size, from LargeTitle at the top to Caption level 2 at the bottom.'),
}

export const Weights: Story = {
  render: () => <WeightsPreview />,
  parameters: desc(
    'The three weight steps on every role: 1 is the boldest, 2 is semibold, and 3 (the default) is regular.',
  ),
}

export const InContext: Story = {
  render: () => (
    <article className="flex max-w-md flex-col gap-(--minis-space-2) rounded-surface bg-surface p-(--minis-space-4)">
      <Caption className="text-muted-foreground">Order 1042</Caption>
      <LargeTitle>Shipping soon</LargeTitle>
      <Subheadline className="text-muted-foreground">Packed at the Berlin warehouse</Subheadline>
      <Text Component="p">The parcel leaves today and arrives at the pick-up point within two business days.</Text>
      <Caption level="2" className="text-muted-foreground">
        Updated 5 minutes ago
      </Caption>
    </article>
  ),
  parameters: desc(
    'The roles together in one block: a caption label, a large title, a supporting subheadline, body text, and a timestamp caption.',
  ),
}
