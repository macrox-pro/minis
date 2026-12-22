import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { CalendarStrip } from './calendar-strip'
import { Stack } from './stack'
import { Text } from './text'

function formatSelected(date: Date, locale?: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function CalendarStripDemo({
  days,
  locale,
  pins,
  scroll,
  today,
}: {
  days?: number
  locale?: string
  pins?: Date[]
  scroll?: boolean
  today?: Date
}) {
  const [date, setDate] = useState(() => new Date(2026, 11, 20))
  return (
    <Stack gap="sm">
      <CalendarStrip
        date={date}
        onChange={setDate}
        days={days}
        locale={locale}
        pins={pins}
        scroll={scroll}
        today={today}
      />
      <Text>{formatSelected(date, locale)}</Text>
    </Stack>
  )
}

const meta: Meta<typeof CalendarStripDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'CalendarStrip is a controlled horizontal date strip with a recycling scroll window. `date` and `onChange` carry the selection, the Arrow keys move it, `pins` draws dots under days, and `today` draws the today ring.',
      },
    },
  },
  title: 'Forms/CalendarStrip',
  component: CalendarStripDemo,
}

export default meta

type Story = StoryObj<typeof CalendarStripDemo>

export const Default: Story = {
  args: { locale: 'en-US' },
  render: (args) => <CalendarStripDemo {...args} />,
}

export const DaysFive: Story = {
  args: { days: 5, locale: 'en-US' },
  render: (args) => <CalendarStripDemo {...args} />,
}

export const Pins: Story = {
  args: {
    locale: 'en-US',
    pins: [new Date(2026, 11, 20), new Date(2026, 11, 22)],
    today: new Date(2026, 11, 22),
  },
  render: (args) => <CalendarStripDemo {...args} />,
}

export const ScrollOff: Story = {
  args: { locale: 'en-US', scroll: false },
  render: (args) => <CalendarStripDemo {...args} />,
}
