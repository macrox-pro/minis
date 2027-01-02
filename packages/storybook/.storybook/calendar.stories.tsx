import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCalendarEvent } from '@tabler/icons-react'
import { useState } from 'react'

import { Calendar, type CalendarProps, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

function formatSelected(date: Date | null, locale?: string) {
  return date == null ? 'No date selected' : new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function CalendarDemo(
  props: Pick<
    CalendarProps,
    | 'locale'
    | 'weekStartsOn'
    | 'minDate'
    | 'maxDate'
    | 'isDateDisabled'
    | 'pins'
    | 'pinTypes'
    | 'dayType'
    | 'dayTypes'
    | 'previousMonthLabel'
    | 'nextMonthLabel'
  >,
) {
  const [date, setDate] = useState<Date | null>(() => new Date())
  return (
    <Stack gap="sm">
      <Text className="flex items-center gap-space-2">
        <IconCalendarEvent aria-hidden="true" />
        Start date
      </Text>
      <Calendar value={date} onValueChange={setDate} {...props} />
      <Text>{formatSelected(date, props.locale)}</Text>
    </Stack>
  )
}

const meta: Meta<typeof CalendarDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'Calendar is the month-grid single-date selector. `value`/`defaultValue` and `onValueChange` carry the selection (uncontrolled when `value` is omitted), `minDate`/`maxDate` and `isDateDisabled` keep days unselectable but focusable, the labels follow `locale`, and the first day of the week derives from the locale until `weekStartsOn` overrides it. `previousMonthLabel` and `nextMonthLabel` override the month-navigation button names. The arrows move focus, PageUp/PageDown change the month, and Enter/Space select. The `today` prop defaults to the live current local day: it moves across local midnight and when the page regains focus, and the stories use that real today.',
      },
    },
  },
  title: 'Date and Time/Calendar',
  component: CalendarDemo,
}

export default meta

type Story = StoryObj<typeof CalendarDemo>

export const Default: Story = {
  args: { locale: 'en-US' },
  render: (args) => <CalendarDemo {...args} />,
  parameters: desc(
    'One selected day and the today ring on the live current day. Press a day to commit it, browse with the month arrows, or use the keyboard: Tab once into the grid, Arrow keys by day and week, Home/End on the week, PageUp/PageDown by month, Enter or Space to select.',
  ),
}

export const Selected: Story = {
  render: () => (
    <Stack gap="sm">
      <Calendar defaultValue={new Date()} locale="en-US" />
      <Text>The uncontrolled form keeps its own selection from `defaultValue`.</Text>
    </Stack>
  ),
  parameters: desc(
    'Without `value` the Calendar is uncontrolled: `defaultValue` seeds the selection and the component keeps it. Today is selected and keeps the today ring on top of the selection fill.',
  ),
}

export const MinMax: Story = {
  args: {
    locale: 'en-US',
    minDate: addDays(new Date(), -7),
    maxDate: addDays(new Date(), 7),
  },
  render: (args) => <CalendarDemo {...args} />,
  parameters: desc(
    'Inclusive bounds: days outside the week before and after today render dimmed and cannot be selected, while the bounds themselves stay selectable. Focus can still travel across them.',
  ),
}

export const DisabledDates: Story = {
  args: {
    locale: 'en-US',
    isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6,
  },
  render: (args) => <CalendarDemo {...args} />,
  parameters: desc(
    '`isDateDisabled` blocks the weekends here. Disabled days stay in the keyboard path with `aria-disabled` and a press, Enter, or Space on them does nothing.',
  ),
}

export const LocaleWeekStart: Story = {
  args: { locale: 'ru-RU', weekStartsOn: 0, previousMonthLabel: 'Earlier month', nextMonthLabel: 'Later month' },
  render: (args) => <CalendarDemo {...args} />,
  parameters: desc(
    '`locale` drives the month title, the weekday labels and the accessible date names (Russian here). `previousMonthLabel` and `nextMonthLabel` override the month buttons. The week starts on Sunday through `weekStartsOn={0}`; without it, the locale would derive Monday.',
  ),
}

export const Pins: Story = {
  args: {
    locale: 'en-US',
    pins: [
      { date: new Date() },
      { date: addDays(new Date(), -10) },
      { date: addDays(new Date(), -5), type: 'event' },
      { date: addDays(new Date(), 4), type: 'holiday' },
    ],
    pinTypes: { holiday: { color: 'var(--minis-destructive)' } },
  },
  render: (args) => <CalendarDemo {...args} />,
  parameters: desc(
    '`pins` draws a dot inside the day indicator under the number. Bare dates keep the kit color, typed pins resolve `pinTypes` colors (`holiday` uses `destructive`), and the selected today turns its default dot contrast on the primary fill while a typed color would stay custom. The last entry for a day wins.',
  ),
}

export const DayTypes: Story = {
  args: {
    locale: 'en-US',
    dayType: (date: Date) => {
      if (date.getDay() === 0 || date.getDay() === 6) return 'weekend'
      return date.getDate() === 25 ? 'holiday' : undefined
    },
    dayTypes: {
      weekend: { color: 'var(--minis-destructive)' },
      holiday: { color: 'var(--minis-primary)', background: 'var(--minis-secondary-background)' },
    },
  },
  render: (args) => <CalendarDemo {...args} />,
  parameters: desc(
    '`dayType` names each day and `dayTypes` carries the colors: weekend numbers tint `destructive`, the 25th takes a secondary background with the primary number, and the selected day keeps the primary fill and ignores day types while the today ring stays independent.',
  ),
}

export const Disabled: Story = {
  render: () => <Calendar defaultValue={new Date()} locale="en-US" disabled />,
  parameters: desc(
    '`disabled` dims the whole grid, disables the month navigation buttons, and stops every day from committing.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <CalendarDemo locale="en-US" />,
  parameters: desc('The same calendar with the color scheme forced to dark through the story globals.'),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <CalendarDemo locale="en-US" />,
  parameters: desc('The selected day and the today ring follow the accent through the semantic tokens.'),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <CalendarDemo locale="en-US" />
    </div>
  ),
  parameters: desc(
    'At the phone viewport the calendar fills the available width capped at 320px: the seven fluid columns fit without page overflow, each day keeps its full-cell hit target, and the circular indicators shrink while their today and focus rings stay contained in the padded cells.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[24rem] max-w-full">
      <CalendarDemo locale="en-US" />
    </div>
  ),
  parameters: desc(
    'At the desktop 1024px viewport the calendar sits in a 384px column: the grid keeps its comfortable cell size and the selection text below follows the commits.',
  ),
}
