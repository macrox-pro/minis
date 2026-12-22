import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Card } from './card'
import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="320" height="160" fill="#2563eb"/></svg>',
  )

const meta: Meta<typeof Card> = {
  title: 'Display/Card',
  component: Card,
  argTypes: {
    variant: { control: 'inline-radio', options: ['surface', 'outlined', 'elevated', 'subtle'] },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
  },
}

export default meta

type Story = StoryObj<typeof Card>

export const Default: Story = {
  args: {
    className: 'max-w-sm',
    header: 'Card title',
    body: 'Card body copy for Storybook review.',
    footer: <Button size="sm">Action</Button>,
  },
}

export const Outlined: Story = { ...Default, args: { ...Default.args, variant: 'outlined' } }

export const Elevated: Story = { ...Default, args: { ...Default.args, variant: 'elevated' } }

export const Subtle: Story = { ...Default, args: { ...Default.args, variant: 'subtle' } }

export const WithMedia: Story = {
  args: {
    padding: 'none',
    className: 'max-w-sm',
    media: <Image alt="Cover" src={PHOTO} width={320} height={160} />,
    header: <div className="px-4 pt-4">Media card</div>,
    body: <div className="px-4 pb-4">Header, media, body, and footer slots.</div>,
  },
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
  parameters: {
    docs: {
      description: {
        story:
          'The four variants against the two page canvases: `outlined` keeps a border without fill, `elevated` keeps a fill with the elevated shadow, and `subtle` fills with the secondary color without a border.',
      },
    },
  },
}
