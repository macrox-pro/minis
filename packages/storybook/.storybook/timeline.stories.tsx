import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck } from '@tabler/icons-react'

import { Timeline } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Timeline> = {
  parameters: {
    docs: {
      description: {
        component:
          'Timeline is a vertical event rail with markers, connectors, and optional timestamps. Markers align with the first line of the timestamp, or the title when the timestamp is absent. Each item renders an optional `time` caption, its `title`, an optional `description`, and a marker that grows to a circle around the `icon` when one is given.',
      },
    },
  },
  title: 'Collections/Timeline',
  component: Timeline,
}

export default meta

type Story = StoryObj<typeof Timeline>

export const Default: Story = {
  args: {
    items: [
      { time: '09:00', title: 'Order placed', description: 'Payment confirmed' },
      { time: '11:20', title: 'Packed', description: 'Warehouse' },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
  parameters: desc(
    'Three events with a timestamp, a title, and a description. Without an `icon` the marker is a small dot on the connector line.',
  ),
}

export const LongText: Story = {
  args: {
    items: [
      {
        time: '09:00',
        title: 'Order placed with a long title that wraps onto the next line when the column is narrow',
        description:
          'Payment confirmed. The packing note asks the warehouse to include a gift receipt, a spare cable, and a printed return label so the recipient can send unused items back without calling support.',
      },
      { time: '11:20', title: 'Packed', description: 'Warehouse' },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
  parameters: desc(
    'Long copy wraps inside the body column while the marker rail keeps its fixed width; the connector stretches to the height of the tallest item.',
  ),
}

export const Icons: Story = {
  args: {
    items: [
      {
        time: '09:00',
        title: 'Order placed',
        description: 'Payment confirmed',
        icon: <IconCheck aria-hidden="true" />,
      },
      { time: '11:20', title: 'Packed', description: 'Warehouse', icon: <IconCheck aria-hidden="true" /> },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
  parameters: desc(
    'An `icon` turns the dot into a filled primary circle; the last item has no icon and keeps its dot, so both markers can be mixed.',
  ),
}

export const WithoutTime: Story = {
  args: {
    items: [
      { title: 'Order placed', description: 'Payment confirmed' },
      { title: 'Packed', description: 'Warehouse' },
      { title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
  parameters: desc('`time` is optional: without it the body starts with the title and no caption is rendered.'),
}

export const Mixed: Story = {
  args: {
    items: [
      { time: '09:00', title: 'Order placed' },
      { title: 'Packed and ready for pickup at the warehouse reception desk' },
      { time: '18:05', title: 'Shipped', icon: <IconCheck aria-hidden="true" /> },
    ],
  },
  parameters: desc('Each marker follows the first line of its own event, even when the title wraps.'),
}

export const WithoutDescription: Story = {
  args: {
    items: [
      { time: '09:00', title: 'Order placed' },
      { time: '11:20', title: 'Packed' },
      { time: '18:05', title: 'Shipped' },
    ],
  },
  parameters: desc('`description` is optional: timestamp and title only.'),
}

export const Single: Story = {
  args: {
    items: [{ time: '09:00', title: 'Order placed', description: 'Payment confirmed' }],
  },
  parameters: desc('A single event: the last item has no connector below its marker.'),
}
