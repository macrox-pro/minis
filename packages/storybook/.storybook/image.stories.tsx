import type { Meta, StoryObj } from '@storybook/react-vite'

import { Image } from '@macrox-pro/minis'

/** A wide inline SVG landscape so cropping and letterboxing are visible. */
const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs><rect width="320" height="180" fill="url(#s)"/><circle cx="250" cy="52" r="26" fill="#fde68a"/><path d="M0 150l70-70 60 50 50-60 70 80 70-40v70H0z" fill="#16a34a"/><rect y="150" width="320" height="30" fill="#166534"/></svg>',
  )

const meta: Meta<typeof Image> = {
  parameters: {
    docs: {
      description: {
        component:
          'Image locks one of four shapes, rectangular, rounded, square, or circle, and renders a native img. `fit` sets cover or contain; the default `fit` value is unlocked, so an omitted `fit` adds no object-fit class and the caller sets the dimensions.',
      },
    },
  },
  title: 'Display/Image',
  component: Image,
  args: { alt: 'Photo', src: PHOTO, width: 240, height: 135 },
  argTypes: {
    shape: { control: 'inline-radio', options: ['rectangular', 'rounded', 'square', 'circular'] },
    fit: { control: 'inline-radio', options: ['cover', 'contain'] },
    src: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Image>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'The default `rectangular` shape on a native img: the caller sets `width` and `height`, and the picture never grows past its container.',
  ),
}

export const Shapes: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-(--minis-space-4)">
      <Image alt="Rectangular" src={PHOTO} width={160} height={90} />
      <Image alt="Rounded" src={PHOTO} shape="rounded" width={160} height={90} />
      <Image alt="Square" src={PHOTO} shape="square" fit="cover" width={120} height={120} />
      <Image alt="Circular" src={PHOTO} shape="circular" fit="cover" width={120} height={120} />
    </div>
  ),
  parameters: desc(
    'The four shapes side by side: rectangular keeps sharp corners, rounded takes the control radius, square and circular force a one-to-one box.',
  ),
}

export const Rounded: Story = {
  args: { shape: 'rounded' },
  parameters: desc('`shape="rounded"` applies the control corner radius and keeps the given dimensions.'),
}

export const Square: Story = {
  args: { shape: 'square', width: 160, height: 160 },
  parameters: desc(
    '`shape="square"` forces a one-to-one box with the control radius. The picture is wider than the box, so without `fit` the browser stretches it.',
  ),
}

export const Circular: Story = {
  args: { shape: 'circular', width: 160, height: 160 },
  parameters: desc('`shape="circular"` forces a one-to-one box with fully rounded corners.'),
}

export const FitCover: Story = {
  render: () => (
    <div className="flex items-start gap-(--minis-space-4)">
      <Image alt="Cover" src={PHOTO} shape="square" fit="cover" width={160} height={160} />
      <Image alt="Cover" src={PHOTO} shape="circular" fit="cover" width={160} height={160} />
    </div>
  ),
  parameters: desc(
    '`fit="cover"` fills the box and crops the overflow: the wide landscape loses its left and right edges inside the square and the circle.',
  ),
}

export const FitContain: Story = {
  render: () => (
    <div className="flex items-start gap-(--minis-space-4)">
      <Image alt="Contain" src={PHOTO} shape="square" fit="contain" width={160} height={160} className="bg-secondary" />
      <Image
        alt="Contain"
        src={PHOTO}
        shape="circular"
        fit="contain"
        width={160}
        height={160}
        className="bg-secondary"
      />
    </div>
  ),
  parameters: desc(
    '`fit="contain"` fits the whole picture inside the box and leaves the rest empty. A secondary background class on the img shows the empty bands.',
  ),
}

export const WithoutFit: Story = {
  render: () => (
    <div className="flex items-start gap-(--minis-space-4)">
      <Image alt="No fit" src={PHOTO} shape="square" width={160} height={160} />
      <Image alt="No fit" src={PHOTO} shape="circular" width={160} height={160} />
    </div>
  ),
  parameters: desc(
    'Without `fit` no object-fit class is added and the browser stretches the picture to the box. The default `fit` value is unlocked, so pass `fit` whenever the box ratio differs from the picture.',
  ),
}
