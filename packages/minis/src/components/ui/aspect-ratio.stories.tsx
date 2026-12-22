import type { Meta, StoryObj } from '@storybook/react-vite'

import { AspectRatio } from './aspect-ratio'
import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs><rect width="320" height="180" fill="url(#s)"/><circle cx="250" cy="52" r="26" fill="#fde68a"/><path d="M0 150l70-70 60 50 50-60 70 80 70-40v70H0z" fill="#16a34a"/><rect y="150" width="320" height="30" fill="#166534"/></svg>',
  )

const meta: Meta<typeof AspectRatio> = {
  parameters: {
    docs: {
      description: {
        component:
          'AspectRatio locks its content to a width/height ratio and covers it. The wrapper is a div with data-slot aspect-ratio, `ratio` takes any positive number, and the width comes from the caller.',
      },
    },
  },
  title: 'Display/AspectRatio',
  component: AspectRatio,
}

export default meta

type Story = StoryObj<typeof AspectRatio>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    ratio: 16 / 9,
    className: 'max-w-sm',
    children: <Image alt="Photo" src={PHOTO} />,
  },
  parameters: desc(
    'A 16:9 box capped at the small width. Change `ratio` in the Controls: the height follows the width, and an img child fills the box with cover fit.',
  ),
}

export const Square: Story = {
  render: () => (
    <AspectRatio ratio={1} className="max-w-48">
      <Image alt="Photo" src={PHOTO} />
    </AspectRatio>
  ),
  parameters: desc('`ratio={1}` is the default: a square box. The wide photo is cropped by the cover fit.'),
}

export const Portrait: Story = {
  render: () => (
    <AspectRatio ratio={3 / 4} className="max-w-40">
      <Image alt="Photo" src={PHOTO} />
    </AspectRatio>
  ),
  parameters: desc('A ratio below one gives a portrait box: 3:4 here.'),
}

export const Ratios: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-(--minis-space-4)">
      <AspectRatio ratio={1} className="w-40">
        <Image alt="Photo" src={PHOTO} />
      </AspectRatio>
      <AspectRatio ratio={4 / 3} className="w-40">
        <Image alt="Photo" src={PHOTO} />
      </AspectRatio>
      <AspectRatio ratio={16 / 9} className="w-40">
        <Image alt="Photo" src={PHOTO} />
      </AspectRatio>
      <AspectRatio ratio={21 / 9} className="w-40">
        <Image alt="Photo" src={PHOTO} />
      </AspectRatio>
    </div>
  ),
  parameters: desc(
    'The common ratios at the same width: 1, 4:3, 16:9, and 21:9. Only the height changes; each box crops the photo to its own shape.',
  ),
}

export const WithContent: Story = {
  render: () => (
    <AspectRatio ratio={16 / 9} className="max-w-sm">
      <div className="flex size-full items-center justify-center rounded-surface bg-secondary text-muted-foreground">
        Any content keeps the ratio
      </div>
    </AspectRatio>
  ),
  parameters: desc(
    'Any content can sit inside: the wrapper only sizes the box, and the cover fit applies to img children alone.',
  ),
}
