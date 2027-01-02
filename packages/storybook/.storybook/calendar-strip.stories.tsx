import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { CalendarStrip, type CalendarStripProps, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

function formatSelected(date: Date, locale?: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function CalendarStripDemo({
  days,
  locale,
  pins,
  pinTypes,
  scroll,
  animation,
  today,
}: Pick<CalendarStripProps, 'days' | 'locale' | 'pins' | 'pinTypes' | 'scroll' | 'animation' | 'today'>) {
  const [date, setDate] = useState(() => new Date())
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
        animation={animation}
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
          'CalendarStrip is a controlled horizontal date strip with a recycling scroll window. `date` and `onChange` carry the selection, the Arrow keys move it, `pins` draws dots under days, and `today` draws the today ring (defaulting to the live current local day). `animation` smooths the centering on press, Arrow keys and external `date` changes: default 360ms `ease-in-out`, `false` jumps, an object sets `duration` and a CSS easing string, a changed target keeps the current glide speed, and reduced motion always jumps.',
      },
    },
  },
  title: 'Date and Time/CalendarStrip',
  component: CalendarStripDemo,
}

export default meta

type Story = StoryObj<typeof CalendarStripDemo>

export const Default: Story = {
  args: { locale: 'en-US' },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    'Seven visible days on a long scrolling window, centered on today with the today ring. Press a day to select it (the strip glides the pressed day to the middle), swipe to browse without changing the date, or focus the strip and use ArrowLeft and ArrowRight. The selected date shows below.',
  ),
}

export const AnimationOff: Story = {
  args: { locale: 'en-US', animation: false },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    '`animation={false}` snaps the centering instantly: every press and Arrow press lands on the selected day without any glide. The default 360ms `ease-in-out` glide stays available by omitting the prop.',
  ),
}

export const AnimationConfig: Story = {
  args: { locale: 'en-US', animation: { duration: 600, easing: 'cubic-bezier(0.2, 0, 0.4, 1)' } },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    'The object form configures the motion: 600ms with a custom `cubic-bezier` easing string here (compare the default 360ms `ease-in-out`). Invalid easing strings fall back to `ease-in-out`, `prefers-reduced-motion` forces the instant jump, and user scrolling cancels a running glide.',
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
    pins: [new Date(), { date: addDays(new Date(), 2), type: 'event' }],
    pinTypes: { default: { color: 'var(--minis-primary)' }, event: { color: 'var(--minis-destructive)' } },
  },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    '`pins` accepts dates and typed entries. `pinTypes` colors the default and event dots and the live today keeps the ring. Today is both selected and pinned; the day after tomorrow is pinned as an event.',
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
  args: { locale: 'de-DE' },
  render: (args) => <CalendarStripDemo {...args} />,
  parameters: desc(
    '`locale` (a BCP 47 tag) drives the weekday and day labels: German here, with the today ring on the live current day.',
  ),
}
