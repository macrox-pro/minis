import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'
import { Skeleton } from './skeleton'
import { Stack } from './stack'
import { Text } from './text'
import { Title } from './title'

const meta: Meta<typeof Skeleton> = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
}

export default meta

type Story = StoryObj<typeof Skeleton>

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
}

export const CustomClass: Story = {
  render: () => (
    <Stack className="max-w-sm rounded-surface bg-background p-4" aria-busy="true" aria-label="Loading profile">
      <Stack direction="row" align="center">
        <Avatar
          fallback={
            <Skeleton className="size-avatar-md min-h-0 rounded-full text-muted-foreground" style={{ minHeight: 0 }} />
          }
        />
        <Stack className="min-w-0 flex-1" gap="sm">
          <Title level="3">
            <Skeleton className="h-4 w-32 text-muted-foreground" style={{ minHeight: 0 }} />
          </Title>
          <Text>
            <Skeleton className="inline-block h-3 w-48 align-middle text-muted-foreground" style={{ minHeight: 0 }} />
          </Text>
        </Stack>
      </Stack>
      <Text className="block">
        <Skeleton className="h-3 w-full text-muted-foreground" style={{ minHeight: 0 }} />
      </Text>
      <Text className="block">
        <Skeleton className="h-3 w-full text-muted-foreground" style={{ minHeight: 0 }} />
      </Text>
      <Text className="block">
        <Skeleton className="h-3 w-2/3 text-muted-foreground" style={{ minHeight: 0 }} />
      </Text>
    </Stack>
  ),
}
