import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { CalendarStrip } from './calendar-strip'

function CalendarStripDemo({ days, locale, pins }: { days?: number; locale?: string; pins?: Date[] }) {
  const [date, setDate] = useState(() => new Date(2026, 11, 20))
  return <CalendarStrip date={date} onChange={setDate} days={days} locale={locale} pins={pins} />
}

const meta: Meta<typeof CalendarStripDemo> = {
  title: 'Forms/CalendarStrip',
  component: CalendarStripDemo,
}

export default meta

type Story = StoryObj<typeof CalendarStripDemo>

export const Default: Story = { args: { locale: 'en-US' } }

export const DaysFive: Story = { args: { days: 5, locale: 'en-US' } }

export const Pins: Story = {
  args: {
    locale: 'en-US',
    pins: [new Date(2026, 11, 20), new Date(2026, 11, 22)],
  },
}
