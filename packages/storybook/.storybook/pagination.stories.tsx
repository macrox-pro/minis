import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Pagination, Stack } from '@macrox-pro/minis'
import { desc } from '../src/story'

function PaginationDemo({
  initialPage = 1,
  pageCount = 12,
  siblingCount,
  previousLabel,
  nextLabel,
  previousIcon,
  nextIcon,
}: {
  initialPage?: number
  pageCount?: number
  siblingCount?: number
  previousLabel?: string
  nextLabel?: string
  previousIcon?: ReactNode
  nextIcon?: ReactNode
}) {
  const [page, setPage] = useState(initialPage)
  return (
    <Stack gap="sm">
      <Pagination
        page={page}
        pageCount={pageCount}
        siblingCount={siblingCount}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        previousIcon={previousIcon}
        nextIcon={nextIcon}
        onPageChange={setPage}
      />
      <p className="m-0 text-muted-foreground">Page: {page}</p>
    </Stack>
  )
}

const meta: Meta<typeof Pagination> = {
  parameters: {
    docs: {
      description: {
        component:
          'Pagination is a single-line, full-width page navigator with built-in chevron Previous and Next controls, numbered pages, and an ellipsis window around the current page. `pageCount` is required. `previousLabel` and `nextLabel` set accessible names and render explicit visible text labels instead of the default chevrons; `previousIcon` and `nextIcon` replace the visible control content with caller icons while keeping those names. Page controls stretch evenly across the row with `flex-1 min-w-0`, and the nav never wraps to a second line.',
      },
    },
  },
  title: 'Navigation/Pagination',
  component: Pagination,
  argTypes: {
    pageCount: { control: 'number' },
    siblingCount: { control: 'number' },
    previousIcon: { control: false },
    nextIcon: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Pagination>

export const Default: Story = {
  render: () => <PaginationDemo />,
  parameters: desc(
    'Controlled through `page` and `onPageChange` over twelve pages. On the first page Previous is disabled; the window shows the first pages, an ellipsis, and the last page.',
  ),
}

export const Middle: Story = {
  render: () => <PaginationDemo initialPage={6} />,
  parameters: desc(
    'In the middle the window shows the first page, one sibling on each side of the current page, and the last page, with an ellipsis in each gap.',
  ),
}

export const Last: Story = {
  render: () => <PaginationDemo initialPage={12} />,
  parameters: desc('On the last page Next is disabled.'),
}

export const FewPages: Story = {
  render: () => <PaginationDemo pageCount={3} initialPage={2} />,
  parameters: desc('With few pages every page fits and no ellipsis appears.'),
}

export const Siblings: Story = {
  render: () => <PaginationDemo initialPage={6} siblingCount={2} />,
  parameters: desc(
    '`siblingCount` sets how many pages show on each side of the current page: two here instead of the default one. Page controls stretch evenly across the single-line full-width row.',
  ),
}

export const WithIcons: Story = {
  render: () => (
    <PaginationDemo
      initialPage={6}
      previousIcon={<IconArrowLeft aria-hidden="true" />}
      nextIcon={<IconArrowRight aria-hidden="true" />}
    />
  ),
  parameters: desc(
    '`previousIcon` and `nextIcon` replace the built-in chevrons with caller icons. The accessible names remain Previous and Next unless the labels are overridden.',
  ),
}

export const CustomNavigationLabels: Story = {
  render: () => <PaginationDemo initialPage={6} previousLabel="Earlier page" nextLabel="Later page" />,
  parameters: desc(
    'Supplying `previousLabel`/`nextLabel` renders explicit visible text labels and uses them as accessible names; long localized labels wrap inside the stretched controls while the navigator stays on one line.',
  ),
}

export const LongLocalizedLabels: Story = {
  tags: ['!autodocs'],
  render: () => (
    <PaginationDemo initialPage={6} previousLabel="Vorherige Seite" nextLabel="Nächste Seite mit einem langen Namen" />
  ),
  parameters: desc(
    'Long translated direction labels keep their full accessible names and wrap inside the stretched controls while the full-width navigator stays on one line.',
  ),
}

export const MixedDirections: Story = {
  tags: ['!autodocs'],
  render: () => (
    <PaginationDemo initialPage={6} previousIcon={<IconArrowLeft aria-hidden="true" />} nextLabel="Nächste Seite" />
  ),
  parameters: desc(
    'An icon can replace one direction while the other keeps its visible label; the navigator still groups each ellipsis with its following page.',
  ),
}

export const Uncontrolled: Story = {
  render: () => <Pagination defaultPage={5} pageCount={12} />,
  parameters: desc('Without `page` the navigator owns its state and starts at `defaultPage`.'),
}
