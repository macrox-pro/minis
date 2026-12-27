import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'

import { Surface } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Surface> = {
  parameters: {
    docs: {
      description: {
        component:
          'Surface is the shared look block. Variants match Card: `surface` is the bordered fill, `outlined` a border without fill, `elevated` a fill with the elevated shadow and no border, `subtle` a secondary fill without a border. Surface owns `rounded-surface`. The optional `Component` selects a native HTML root and `data-slot` names it for composition.',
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

export const Default: Story = {
  args: {
    className: 'max-w-sm p-space-4',
    children: 'Surface holds caller content.',
  },
  parameters: desc('The default `surface` look with caller content. Padding comes from the caller `className`.'),
}

const VariantsCanvas: Decorator = (Story) => (
  <div className="flex flex-col gap-space-4">
    <div className="flex flex-wrap gap-space-4 rounded-surface bg-background p-space-4">
      <Story />
    </div>
    <div className="flex flex-wrap gap-space-4 rounded-surface bg-secondary p-space-4">
      <Story />
    </div>
  </div>
)

export const Variants: Story = {
  render: () => (
    <>
      <Surface variant="surface" className="max-w-48 p-space-4">
        <span className="text-size-caption-1 leading-caption-1">surface</span>
        <p className="text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">Surface copy.</p>
      </Surface>
      <Surface variant="outlined" className="max-w-48 p-space-4">
        <span className="text-size-caption-1 leading-caption-1">outlined</span>
        <p className="text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">Surface copy.</p>
      </Surface>
      <Surface variant="elevated" className="max-w-48 p-space-4">
        <span className="text-size-caption-1 leading-caption-1">elevated</span>
        <p className="text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">Surface copy.</p>
      </Surface>
      <Surface variant="subtle" className="max-w-48 p-space-4">
        <span className="text-size-caption-1 leading-caption-1">subtle</span>
        <p className="text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">Surface copy.</p>
      </Surface>
    </>
  ),
  decorators: [VariantsCanvas],
  parameters: desc(
    'The four variants against the two page canvases Card OnSurface already uses: `outlined` keeps a border without fill, `elevated` keeps a fill with the elevated shadow, and `subtle` fills with the secondary color without a border.',
  ),
}

export const Semantic: Story = {
  render: () => (
    <Surface
      Component="article"
      data-slot="release-note"
      aria-labelledby="release-note-title"
      className="max-w-sm p-space-4"
    >
      <h2 id="release-note-title" className="text-size-headline leading-headline">
        Release notes
      </h2>
      <p>Saved items are now available offline.</p>
    </Surface>
  ),
  parameters: desc(
    'An article root takes native attributes and uses a caller-defined data slot. The same Surface recipe sets the appearance.',
  ),
}
