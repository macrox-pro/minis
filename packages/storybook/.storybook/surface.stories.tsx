import type { Meta, StoryObj } from '@storybook/react-vite'

import { Surface } from '@macrox-pro/minis'

const meta: Meta<typeof Surface> = {
  parameters: {
    docs: {
      description: {
        component:
          'Surface is the shared look block. Variants match Card: `surface` is the bordered fill, `outlined` a border without fill, `elevated` a fill with the elevated shadow and no border, `subtle` a secondary fill without a border. Surface owns `rounded-surface` and has no padding axis.',
      },
    },
  },
  title: 'Display/Surface',
  component: Surface,
  argTypes: {
    variant: { control: 'inline-radio', options: ['surface', 'outlined', 'elevated', 'subtle'] },
  },
}

export default meta

type Story = StoryObj<typeof Surface>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    className: 'max-w-sm p-space-4',
    children: 'Surface holds caller content.',
  },
  parameters: desc('The default `surface` look with caller content. Padding comes from the caller `className`.'),
}

function VariantRow({ canvas }: { canvas: string }) {
  return (
    <div className={`flex gap-4 ${canvas}`}>
      {(['surface', 'outlined', 'elevated', 'subtle'] as const).map((variant) => (
        <Surface key={variant} variant={variant} className="max-w-48 p-space-4">
          <span className="text-size-caption-1 leading-caption-1">{variant}</span>
          <p className="text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">Surface copy.</p>
        </Surface>
      ))}
    </div>
  )
}

export const Variants: Story = {
  render: () => (
    <div className="space-y-4">
      <VariantRow canvas="rounded-surface bg-background p-4" />
      <VariantRow canvas="rounded-surface bg-secondary p-4" />
    </div>
  ),
  parameters: desc(
    'The four variants against the two page canvases Card OnSurface already uses: `outlined` keeps a border without fill, `elevated` keeps a fill with the elevated shadow, and `subtle` fills with the secondary color without a border.',
  ),
}
