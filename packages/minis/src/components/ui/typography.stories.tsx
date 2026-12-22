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

const meta: Meta<typeof HierarchyPreview> = {
  parameters: {
    docs: {
      description: {
        component:
          'The Typography role components map the ten type roles onto any element through `Component`. This overview renders every role at its token sizes for side-by-side review.',
      },
    },
  },
  title: 'Typography/Overview',
  component: HierarchyPreview,
}

export default meta

type Story = StoryObj<typeof HierarchyPreview>

export const Hierarchy: Story = {
  render: () => <HierarchyPreview />,
}

export const Weights: Story = {
  render: () => <WeightsPreview />,
}
