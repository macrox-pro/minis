import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Card } from './card'
import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs><rect width="320" height="160" fill="url(#s)"/><circle cx="250" cy="46" r="24" fill="#fde68a"/><path d="M0 134l70-62 60 44 50-54 70 72 70-36v62H0z" fill="#16a34a"/></svg>',
  )

const meta: Meta<typeof Card> = {
  parameters: {
    docs: {
      description: {
        component:
          'Card is the Display block with four variants that carry distinct looks: `surface` is the bordered fill, `outlined` a border without fill, `elevated` a fill with the elevated shadow and no border, `subtle` a secondary fill without a border. Four padding steps set the inner gap and padding, and the `media`, `header`, `body`, and `footer` slots render in that order.',
      },
    },
  },
  title: 'Display/Card',
  component: Card,
  argTypes: {
    variant: { control: 'inline-radio', options: ['surface', 'outlined', 'elevated', 'subtle'] },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    media: { control: false },
    header: { control: 'text' },
    body: { control: 'text' },
    footer: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Card>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const base = {
  className: 'max-w-sm',
  header: 'Card title',
  body: 'Card body copy for Storybook review.',
  footer: <Button size="sm">Action</Button>,
}

export const Default: Story = {
  args: base,
  parameters: desc(
    'The default look: the `surface` variant and `md` padding with header, body, and footer slots. The footer action is a caller-provided Button.',
  ),
}

export const Outlined: Story = {
  args: { ...base, variant: 'outlined' },
  parameters: desc('`outlined` keeps the border and drops the fill, so the page shows through.'),
}

export const Elevated: Story = {
  args: { ...base, variant: 'elevated' },
  parameters: desc('`elevated` keeps the fill, drops the border, and lifts the card with the elevated shadow.'),
}

export const Subtle: Story = {
  args: { ...base, variant: 'subtle' },
  parameters: desc('`subtle` fills with the secondary color and drops the border for a quiet block.'),
}

function VariantRow({ canvas }: { canvas: string }) {
  return (
    <div className={`flex gap-4 ${canvas}`}>
      {(['surface', 'outlined', 'elevated', 'subtle'] as const).map((variant) => (
        <Card key={variant} variant={variant} className="max-w-48">
          <span className="text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)">
            {variant}
          </span>
          <p className="text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2) text-muted-foreground">
            Card copy.
          </p>
        </Card>
      ))}
    </div>
  )
}

export const OnSurface: Story = {
  render: () => (
    <div className="space-y-4">
      <VariantRow canvas="rounded-surface bg-background p-4" />
      <VariantRow canvas="rounded-surface bg-secondary p-4" />
    </div>
  ),
  parameters: desc(
    'The four variants against the two page canvases: `outlined` keeps a border without fill, `elevated` keeps a fill with the elevated shadow, and `subtle` fills with the secondary color without a border.',
  ),
}

export const Paddings: Story = {
  render: () => (
    <div className="flex flex-wrap gap-(--minis-space-4)">
      <Card variant="outlined" padding="none" className="w-40" media={<Image alt="Cover" src={PHOTO} />}>
        <span className="px-(--minis-space-4) py-(--minis-space-3)">none</span>
      </Card>
      {(['sm', 'md', 'lg'] as const).map((padding) => (
        <Card key={padding} variant="outlined" padding={padding} className="w-40">
          <span>{padding}</span>
          <p className="m-0 text-muted-foreground">Gap and padding follow the step.</p>
        </Card>
      ))}
    </div>
  ),
  parameters: desc(
    'The four padding steps. `none` removes the gap and padding for caller-managed layouts such as an edge-to-edge image; `sm`, `md` (default), and `lg` grow the inner gap together with the padding.',
  ),
}

export const WithMedia: Story = {
  args: {
    padding: 'none',
    className: 'max-w-sm',
    media: <Image alt="Cover" src={PHOTO} width={320} height={160} />,
    header: 'Media card',
    body: 'The media slot spans the card width. With no padding the header, body, and footer need their own spacing.',
  },
  render: (args) => (
    <Card
      {...args}
      header={<div className="px-(--minis-space-4) pt-(--minis-space-4)">{args.header}</div>}
      body={<div className="px-(--minis-space-4) pb-(--minis-space-4)">{args.body}</div>}
    />
  ),
  parameters: desc(
    '`media` renders first and spans the card width. With `padding="none"` the image sits edge to edge and the slots below carry their own padding.',
  ),
}

export const MediaInsidePadding: Story = {
  render: () => (
    <Card className="max-w-sm" media={<Image alt="Cover" src={PHOTO} width={320} height={160} />}>
      <span>Media card</span>
      <p className="m-0 text-muted-foreground">With the default padding the image stays inside the card padding.</p>
    </Card>
  ),
  parameters: desc('The same media slot under the default padding: the image is inset by the card padding.'),
}

export const HeaderOnly: Story = {
  args: { header: 'Card title', children: 'Body passed as children instead of the body slot.' },
  render: (args) => <Card {...args} className="max-w-sm" />,
  parameters: desc(
    '`header` and children without a footer. Children render in place of the `body` slot; when `body` is set, it wins and the children are not rendered.',
  ),
}

export const WithoutSlots: Story = {
  args: { children: 'A card can hold any composed content without the header, body, or footer slots.' },
  render: (args) => <Card {...args} className="max-w-sm" />,
  parameters: desc('No slots: the children render alone and the gap and padding still apply.'),
}

export const FooterRow: Story = {
  render: () => (
    <Card
      className="max-w-sm"
      header="Card title"
      body="Two actions in the footer sit in a caller-made row."
      footer={
        <div className="flex justify-end gap-(--minis-space-2)">
          <Button variant="secondary" size="sm">
            Cancel
          </Button>
          <Button size="sm">Save</Button>
        </div>
      }
    />
  ),
  parameters: desc('The `footer` takes any node: here a caller-made row with two Buttons aligned to the end.'),
}
