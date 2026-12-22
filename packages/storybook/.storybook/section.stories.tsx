import { Fragment } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Divider, Button, Caption, Cell, Field, Input, List, Section, Stack, Surface, Text } from '@macrox-pro/minis'

const meta: Meta<typeof Section> = {
  parameters: {
    docs: {
      description: {
        component:
          'Section is a padded, rounded surface block. An optional `header` names the section through `aria-labelledby`: text renders as a level-two subheadline, and a component renders as given. An optional `footer` sits after the children. The content is composed by the caller.',
      },
    },
  },
  title: 'Collections/Section',
  component: Section,
  argTypes: {
    header: { control: 'text' },
    footer: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Section>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

function CellRows({ labels }: { labels: string[] }) {
  return (
    <Surface variant="subtle" className="p-space-2">
      <List>
        {labels.map((label, index) => (
          <Fragment key={label}>
            {index > 0 ? <Divider /> : null}
            <li >
                <Cell onClick={() => {}}>{label}</Cell>            
            </li>            
          </Fragment>
        ))}
      </List>
    </Surface>
  )
}

export const Default: Story = {
  args: {
    header: 'Mail',
    children: <CellRows labels={['Inbox', 'Archive']} />,
  },
  parameters: desc('A header above a List of Cells on a subtle Surface, so the rows read against the Section fill.'),
}

export const WithoutHeader: Story = {
  args: {
    children: <CellRows labels={['Inbox', 'Archive']} />,
  },
  parameters: desc(
    'Without `header` nothing renders above the content and the section sets no `aria-labelledby`. Pass `aria-label` yourself when the block still needs an accessible name.',
  ),
}

export const WithFooter: Story = {
  args: {
    header: 'Mail',
    footer: 'Unread messages stay in Inbox until you open them.',
    children: <CellRows labels={['Inbox', 'Archive']} />,
  },
  parameters: desc('A text `footer` after the list. The caller owns the footer copy.'),
}

export const WithComponentSlots: Story = {
  render: () => (
    <Section
      className="max-w-sm"
      header={
        <div className="flex items-center justify-between gap-space-2">
          <Text weight="2">Mail</Text>
          <Button size="sm" variant="ghost">
            Edit
          </Button>
        </div>
      }
      footer={<Caption className="text-muted-foreground">Unread messages stay in Inbox until you open them.</Caption>}
    >
      <CellRows labels={['Inbox', 'Archive']} />
    </Section>
  ),
  parameters: desc(
    '`header` and `footer` accept components as well as text. Here the header is a row with a Button, and the footer is a Caption.',
  ),
}

export const WithControls: Story = {
  render: () => (
    <Section header="Shipping address" className="max-w-sm">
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
    <Section header="About" className="max-w-md">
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
      <Section header="Mail">
        <CellRows labels={['Inbox']} />
      </Section>
      <Section header="Notifications" footer="You can change this later." className="p-space-5">
        <Text>You are subscribed to order updates.</Text>
      </Section>
      <Section aria-label="Storage" className="p-space-3">
        <Text>1.2 GB of 5 GB used.</Text>
      </Section>
    </Stack>
  ),
  parameters: desc(
    'Every shape in one place: the default padding, a section with wider padding and a footer, and a compact section named through `aria-label`. Padding comes from the base class, so a `className` can tighten or widen it.',
  ),
}
