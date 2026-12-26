import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { CalendarStrip, type CalendarStripProps, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

function formatSelected(date: Date, locale?: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function CalendarStripDemo({
  days,
  locale,
  pins,
  pinTypes,
  scroll,
  today,
}: Pick<CalendarStripProps, 'days' | 'locale' | 'pins' | 'pinTypes' | 'scroll' | 'today'>) {
  const [date, setDate] = useState(() => new Date(2026, 11, 20))
  return (
    <Stack gap="sm">
      <CalendarStrip
        date={date}
        onChange={setDate}
        days={days}
        locale={locale}
        pins={pins}
        pinTypes={pinTypes}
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
  parameters: desc(
    'Seven visible days on a long scrolling window. Press a day to select it, swipe to browse without changing the date, or focus the strip and use ArrowLeft and ArrowRight. The selected date shows below.',
  ),
}

export const DaysFive: Story = {
  args: { days: 5, locale: 'en-US' },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc('`days` sets how many days stay visible: five wider cells here.'),
}

export const Pins: Story = {
  args: {
    locale: 'en-US',
    pins: [new Date(2026, 11, 20), { date: new Date(2026, 11, 22), type: 'event' }],
    pinTypes: { default: { color: 'var(--minis-primary)' }, event: { color: 'var(--minis-destructive)' } },
    today: new Date(2026, 11, 22),
  },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    '`pins` accepts dates and typed entries. `pinTypes` colors the default and event dots and `today` draws the ring on that day. December 20 is both selected and pinned; December 22 is pinned and today.',
  ),
}

export const ScrollOff: Story = {
  args: { locale: 'en-US', scroll: false },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    '`scroll={false}` shows exactly `days` dates centered on the selected one, with no scrolling window.',
  ),
}

export const Locale: Story = {
  args: { locale: 'de-DE', today: new Date(2026, 11, 22) },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    '`locale` (a BCP 47 tag) drives the weekday and day labels: German here, with the today ring on December 22.',
  ),
}
