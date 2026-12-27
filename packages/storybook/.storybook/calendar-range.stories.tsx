import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { CalendarRange, type CalendarRangeProps, type CalendarRangeValue, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

const TODAY = new Date(2026, 11, 22)

function formatRange(value: CalendarRangeValue | null, locale?: string) {
  if (value == null) return 'No range selected'
  const format = (date: Date) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
  return value.to == null ? `${format(value.from)} – …` : `${format(value.from)} – ${format(value.to)}`
}

function CalendarRangeDemo(
  props: Pick<CalendarRangeProps, 'locale' | 'weekStartsOn' | 'minDate' | 'maxDate' | 'isDateDisabled'>,
) {
  const [range, setRange] = useState<CalendarRangeValue | null>(() => ({
    from: new Date(2026, 11, 14),
    to: new Date(2026, 11, 18),
  }))
  return (
    <Stack gap="sm">
      <CalendarRange value={range} onValueChange={setRange} today={TODAY} {...props} />
      <Text>{formatRange(range, props.locale)}</Text>
    </Stack>
  )
}

const meta: Meta<typeof CalendarRangeDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'CalendarRange is the month-grid range selector: `value`/`defaultValue` is `{ from, to? }` (uncontrolled when `value` is omitted) and `onValueChange` emits the normalized local-midnight range with `from <= to`. The first press starts a pending `{ from }`, the second completes it (reversed presses swap, the same day gives equal endpoints), and the next press restarts. Disabled days cannot be endpoints but may sit inside a range. `locale`, `weekStartsOn`, bounds, `today`, the APG grid keyboard and Field wiring match Calendar.',
      },
    },
  },
  title: 'Forms/CalendarRange',
  component: CalendarRangeDemo,
}

export default meta

type Story = StoryObj<typeof CalendarRangeDemo>

export const Default: Story = {
  args: { locale: 'en-US', weekStartsOn: 1 },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'A completed range from December 14 to 18: the endpoints use the primary fill, the days between use the secondary fill, and the today ring stays on December 22 outside the range.',
  ),
}

export const SelectedRange: Story = {
  args: { locale: 'en-US', weekStartsOn: 1 },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Press any enabled day to restart the range, then press a second day to complete it. The text below shows the pending `from – …` state and the normalized range; pressing a later day second swaps the endpoints so `from <= to`.',
  ),
}

export const MinMax: Story = {
  args: { locale: 'en-US', weekStartsOn: 1, minDate: new Date(2026, 11, 10), maxDate: new Date(2026, 11, 24) },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Inclusive bounds from December 10 to 24 dim the days outside them; the bounds themselves stay selectable and disabled days cannot become range endpoints.',
  ),
}

export const DisabledDates: Story = {
  args: {
    locale: 'en-US',
    weekStartsOn: 1,
    isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6,
  },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    '`isDateDisabled` blocks weekends. A range may still span a disabled Saturday or Sunday: the middle day keeps the secondary range fill and `aria-selected`, while pressing a disabled endpoint does nothing.',
  ),
}

export const Locale: Story = {
  args: { locale: 'ru-RU', weekStartsOn: 0 },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    '`locale` drives the month title, weekday labels and accessible date names (Russian here), and `weekStartsOn={0}` starts the week on Sunday.',
  ),
}

export const Disabled: Story = {
  render: () => (
    <CalendarRange
      defaultValue={{ from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) }}
      today={TODAY}
      locale="en-US"
      weekStartsOn={1}
      disabled
    />
  ),
  parameters: desc(
    '`disabled` dims the grid, disables the month navigation buttons and stops every day from committing.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <CalendarRangeDemo locale="en-US" weekStartsOn={1} />,
  parameters: desc(
    'The range calendar with the dark color scheme forced through story globals; endpoints and middle days follow the semantic tokens.',
  ),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <CalendarRangeDemo locale="en-US" weekStartsOn={1} />,
  parameters: desc('The range endpoints and today ring follow the accent through the semantic tokens.'),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <CalendarRangeDemo locale="en-US" weekStartsOn={1} />
    </div>
  ),
  parameters: desc(
    'At the phone viewport the range calendar fills the available width capped at 320px: the seven fluid columns fit without page overflow while the day buttons keep their control height.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[24rem] max-w-full">
      <CalendarRangeDemo locale="en-US" weekStartsOn={1} />
    </div>
  ),
  parameters: desc(
    'At the desktop 1024px viewport the range calendar sits in a 384px column with the same range marks and pending text.',
  ),
}
