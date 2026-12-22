import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from './spinner'
import { Stack } from './stack'

const meta: Meta<typeof Spinner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Spinner is an indeterminate activity indicator with control sizes and five colors. It renders a status region named Loading and spins a ring drawn with the current text color; children replace the ring.',
      },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    color: { control: 'inline-radio', options: ['accent', 'primary', 'muted', 'destructive', 'success'] },
  },
}

export default meta

type Story = StoryObj<typeof Spinner>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'The medium size in the accent color. The ring spins with a CSS animation and the element announces itself as Loading.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="lg">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </Stack>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The box follows the control sizes; the ring is the small icon on `sm` and the large icon on `md` and `lg`.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small size fits inside compact rows and captions.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large size suits a full-area loading state.'),
}

export const Colors: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="md">
      <Spinner color="accent" />
      <Spinner color="primary" />
      <Spinner color="muted" />
      <Spinner color="destructive" />
      <Spinner color="success" />
    </Stack>
  ),
  parameters: desc(
    'Five colors: `accent` (default), `primary`, `muted`, `destructive`, and `success`. The color only changes the ring stroke.',
  ),
}

export const CustomContent: Story = {
  render: () => (
    <Spinner size="lg" aria-label="Syncing">
      <svg aria-hidden="true" className="size-full animate-spin" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="42 14" />
      </svg>
    </Spinner>
  ),
  parameters: desc(
    'Children replace the built-in ring. Without the default content the automatic Loading label is not set, so pass `aria-label` yourself.',
  ),
}
