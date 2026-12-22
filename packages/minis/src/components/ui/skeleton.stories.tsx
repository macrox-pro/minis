import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'
import { Skeleton } from './skeleton'
import { Stack } from './stack'
import { Text } from './text'
import { Title } from './title'

const meta: Meta<typeof Skeleton> = {
  parameters: {
    docs: {
      description: {
        component:
          'Skeleton renders a pulse placeholder block with control corners on the secondary fill. The block keeps a minimum height of the medium control, so a width alone gives a block and a thin line needs the minimum reset through `style`. The element is hidden from assistive technology.',
      },
    },
  },
  title: 'Feedback/Skeleton',
  component: Skeleton,
}

export default meta

type Story = StoryObj<typeof Skeleton>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: () => (
    <Stack className="max-w-sm rounded-surface bg-background p-4" aria-busy="true" aria-label="Loading profile">
      <Stack direction="row" align="center">
        <Avatar fallback={<Skeleton className="size-avatar-md min-h-0 rounded-full" style={{ minHeight: 0 }} />} />
        <Stack className="min-w-0 flex-1" gap="sm">
          <Title level="3">
            <Skeleton className="h-4 w-32" style={{ minHeight: 0 }} />
          </Title>
          <Text>
            <Skeleton className="inline-block h-3 w-48 align-middle" style={{ minHeight: 0 }} />
          </Text>
        </Stack>
      </Stack>
      <Text className="block">
        <Skeleton className="h-3 w-full" style={{ minHeight: 0 }} />
      </Text>
      <Text className="block">
        <Skeleton className="h-3 w-full" style={{ minHeight: 0 }} />
      </Text>
      <Text className="block">
        <Skeleton className="h-3 w-2/3" style={{ minHeight: 0 }} />
      </Text>
    </Stack>
  ),
  parameters: desc(
    'A loading profile: a round placeholder for the avatar, a title line, and body lines. The container carries `aria-busy` and a label because the placeholders themselves are hidden from assistive technology.',
  ),
}

export const Block: Story = {
  render: () => <Skeleton className="w-48" />,
  parameters: desc('A block with only a width: the height falls to the built-in minimum of the medium control.'),
}

export const Lines: Story = {
  render: () => (
    <Stack className="w-full max-w-sm" gap="sm">
      <Skeleton className="h-4 w-40" style={{ minHeight: 0 }} />
      <Skeleton className="h-3 w-full" style={{ minHeight: 0 }} />
      <Skeleton className="h-3 w-full" style={{ minHeight: 0 }} />
      <Skeleton className="h-3 w-2/3" style={{ minHeight: 0 }} />
    </Stack>
  ),
  parameters: desc(
    'Thin text lines: each line sets its height through a class and resets the minimum height through `style={{ minHeight: 0 }}`.',
  ),
}

export const Shapes: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="md">
      <Skeleton className="size-avatar-md min-h-0 rounded-full" style={{ minHeight: 0 }} />
      <Skeleton className="size-20 min-h-0 rounded-control" style={{ minHeight: 0 }} />
      <Skeleton className="h-10 w-48 rounded-surface" />
      <Skeleton className="h-3 w-24 rounded-full" style={{ minHeight: 0 }} />
    </Stack>
  ),
  parameters: desc(
    'Corner classes change the shape: a circle for an avatar, a rounded square, a surface-radius banner, and a pill. Size classes need the minimum reset as well.',
  ),
}

export const ListRows: Story = {
  render: () => (
    <Stack className="w-full max-w-sm rounded-surface bg-surface" aria-busy="true" aria-label="Loading list">
      {[64, 80, 48].map((width) => (
        <Stack
          key={width}
          direction="row"
          align="center"
          gap="md"
          className="px-(--minis-space-4) py-(--minis-space-3)"
        >
          <Skeleton className="size-avatar-sm min-h-0 rounded-full" style={{ minHeight: 0 }} />
          <Stack className="flex-1" gap="sm">
            <Skeleton className="h-4" style={{ minHeight: 0, width }} />
            <Skeleton className="h-3 w-24" style={{ minHeight: 0 }} />
          </Stack>
        </Stack>
      ))}
    </Stack>
  ),
  parameters: desc(
    'Rows composed into a list placeholder: an avatar circle and two lines per row, each line with its own width.',
  ),
}
