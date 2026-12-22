import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Cell } from './cell'
import { Field } from './field'
import { Input } from './input'
import { List } from './list'
import { Section } from './section'
import { Stack } from './stack'
import { Text } from './text'

const meta: Meta<typeof Section> = {
  parameters: {
    docs: {
      description: {
        component:
          'Section is a padded, rounded surface block. An optional `title` renders as a level-two subheadline above the children and names the section through `aria-labelledby`; the content is composed by the caller.',
      },
    },
  },
  title: 'Collections/Section',
  component: Section,
}

export default meta

type Story = StoryObj<typeof Section>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    title: 'Mail',
    children: (
      <List>
        <li>
          <Cell>Inbox</Cell>
        </li>
        <li>
          <Cell>Archive</Cell>
        </li>
      </List>
    ),
  },
  parameters: desc('A title above a List of Cells: the common section shape.'),
}

export const WithoutTitle: Story = {
  args: {
    children: (
      <List>
        <li>
          <Cell>Inbox</Cell>
        </li>
        <li>
          <Cell>Archive</Cell>
        </li>
      </List>
    ),
  },
  parameters: desc(
    'Without `title` nothing renders above the content and the section sets no `aria-labelledby`. Pass `aria-label` yourself when the block still needs an accessible name.',
  ),
}

export const WithControls: Story = {
  render: () => (
    <Section title="Shipping address" className="max-w-sm">
      <Stack gap="sm">
        <Field label="City">
          <Input name="city" placeholder="City" />
        </Field>
        <Field label="Street">
          <Input name="street" placeholder="Street" />
        </Field>
        <Button type="button">Save</Button>
      </Stack>
    </Section>
  ),
  parameters: desc('Any content composes: a Stack with two Field inputs and a Button inside one section.'),
}

export const WithText: Story = {
  render: () => (
    <Section title="About" className="max-w-md">
      <Stack gap="sm">
        <Text>
          Orders ship within two business days. The tracking number appears here as soon as the carrier scans the
          parcel.
        </Text>
        <Text className="text-muted-foreground">Delivery to a pick-up point costs the same as home delivery.</Text>
      </Stack>
    </Section>
  ),
  parameters: desc('Plain text content: two paragraphs in a Stack, the second muted through a text color class.'),
}

export const AllStates: Story = {
  render: () => (
    <Stack gap="md" className="max-w-sm">
      <Section title="Mail">
        <List>
          <li>
            <Cell>Inbox</Cell>
          </li>
        </List>
      </Section>
      <Section title="Notifications" className="p-(--minis-space-5)">
        <Text>You are subscribed to order updates.</Text>
      </Section>
      <Section aria-label="Storage" className="p-(--minis-space-3)">
        <Text>1.2 GB of 5 GB used.</Text>
      </Section>
    </Stack>
  ),
  parameters: desc(
    'Every shape in one place: the default padding, a section with wider padding, and an untitled compact section named through `aria-label`. Padding comes from the base class, so a `className` can tighten or widen it.',
  ),
}
