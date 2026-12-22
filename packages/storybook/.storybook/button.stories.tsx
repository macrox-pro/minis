import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconDownload, IconPlus } from '@tabler/icons-react'

import { Button } from '@macrox-pro/minis'

const meta: Meta<typeof Button> = {
  parameters: {
    docs: {
      description: {
        component:
          'Button is the Actions group control with five variants and three sizes. `outline` is a transparent bordered fill, `loading` swaps the label for a spinner, and `Component` or `href` renders links.',
      },
    },
  },
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Button' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'outline', 'ghost', 'destructive'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    Component: { control: 'select', options: ['button', 'a'] },
  },
}

export default meta

type Story = StoryObj<typeof Button>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const variants = ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const
const sizes = ['sm', 'md', 'lg'] as const
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export const Default: Story = {
  parameters: desc(
    'The primary button at the default md size. Use the Controls panel to switch the variant, the size, and the slots.',
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {capitalize(variant)}
        </Button>
      ))}
    </div>
  ),
  parameters: desc(
    'All five variants: `primary` for the main action, `secondary` and `outline` for paired actions, `ghost` for toolbar and inline actions, and `destructive` for irreversible actions. `outline` keeps a transparent fill with the border.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <Button key={size} size={size}>
          {capitalize(size)}
        </Button>
      ))}
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height, padding, gap, and the label type role follow the size step.',
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Default</Button>
      <Button disabled>Disabled</Button>
      <Button loading>Loading</Button>
    </div>
  ),
  parameters: desc(
    'Default, disabled, and loading. A disabled button uses the disabled opacity token and ignores clicks; a loading button swaps the label for a spinner, sets `aria-busy`, and blocks clicks. Hover, pressed, and focus states follow the pointer and the keyboard.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  parameters: desc('A disabled button keeps its size and label and ignores pointer input.'),
}

export const Loading: Story = {
  args: { loading: true },
  parameters: desc('`loading` keeps the button width, hides the label, and shows a spinner with `aria-busy`.'),
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button before={<IconPlus aria-hidden="true" />}>Create</Button>
      <Button variant="outline" after={<IconDownload aria-hidden="true" />}>
        Download
      </Button>
      <Button
        variant="ghost"
        size="sm"
        before={<IconPlus aria-hidden="true" />}
        after={<IconDownload aria-hidden="true" />}
      >
        Both slots
      </Button>
    </div>
  ),
  parameters: desc(
    'The `before` and `after` slots place icons inside the button; the icon size follows the button size and the gap uses the control gap token.',
  ),
}

export const Stretched: Story = {
  args: { stretched: true },
  parameters: desc(
    '`stretched` fills the container width. Combine it with a form or a card footer for full-width actions.',
  ),
}

export const AsAnchor: Story = {
  args: { Component: 'a', href: '#button', children: 'Open link' },
  parameters: desc(
    '`Component` and `href` render the same look on an anchor. The active and hover fills stay the same.',
  ),
}

export const DisabledAnchor: Story = {
  args: { Component: 'a', href: '#button', disabled: true, children: 'Disabled link' },
  parameters: desc(
    'A disabled anchor sets `aria-disabled` and blocks click navigation, because anchors have no native `disabled` attribute.',
  ),
}
