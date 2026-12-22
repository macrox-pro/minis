import type { Meta, StoryObj } from '@storybook/react-vite'

import { Breadcrumbs } from '@macrox-pro/minis'

const trail = [{ label: 'Home', href: '#home' }, { label: 'Docs', href: '#docs' }, { label: 'Catalog' }]

const meta: Meta<typeof Breadcrumbs> = {
  parameters: {
    docs: {
      description: {
        component:
          'Breadcrumbs renders a trail of items inside a nav named Breadcrumb. Items with an `href` are links; the last item is the current page, marked with `aria-current` and drawn in the foreground color. Long trails collapse behind an ellipsis through `maxItems`.',
      },
    },
  },
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  argTypes: {
    divider: { control: 'inline-radio', options: ['slash', 'chevron', 'dot'] },
    maxItems: { control: 'number' },
  },
}

export default meta

type Story = StoryObj<typeof Breadcrumbs>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: { items: trail },
  parameters: desc(
    'Three items with the chevron divider (the default). The first two are links; the last is the current page.',
  ),
}

export const Slash: Story = {
  args: { divider: 'slash', items: trail },
  parameters: desc('`divider="slash"` separates the items with a slash.'),
}

export const Dot: Story = {
  args: { divider: 'dot', items: trail },
  parameters: desc('`divider="dot"` separates the items with a middle dot.'),
}

export const Chevron: Story = {
  args: { divider: 'chevron', items: trail },
  parameters: desc('`divider="chevron"` is the default divider.'),
}

export const Collapsed: Story = {
  args: {
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Docs', href: '#docs' },
      { label: 'Guides', href: '#guides' },
      { label: 'Catalog', href: '#catalog' },
      { label: 'Button' },
    ],
  },
  parameters: desc(
    'Five items exceed the default `maxItems` of four: the trail collapses to the first item, an ellipsis, and the last two items.',
  ),
}

export const MaxItems: Story = {
  args: {
    maxItems: 3,
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Docs', href: '#docs' },
      { label: 'Guides', href: '#guides' },
      { label: 'Catalog', href: '#catalog' },
      { label: 'Button' },
    ],
  },
  parameters: desc('`maxItems={3}` keeps the first item, the ellipsis, and only the current page.'),
}

export const Single: Story = {
  args: { items: [{ label: 'Home' }] },
  parameters: desc('A single item has no divider and is the current page.'),
}

export const WithoutLinks: Story = {
  args: {
    items: [{ label: 'Home' }, { label: 'Docs' }, { label: 'Catalog' }],
  },
  parameters: desc(
    'Items without an `href` are plain muted text, for trails that reflect a path the user cannot click.',
  ),
}

export const OverridableSeparator: Story = {
  args: {
    items: trail,
    separator: <span aria-hidden="true">→</span>,
  },
  parameters: desc('A `separator` node replaces the default separator wrapper entirely, including its span.'),
}
