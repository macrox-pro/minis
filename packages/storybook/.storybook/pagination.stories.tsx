import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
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
          'Pagination is a page navigator with Previous and Next controls, numbered pages, and an ellipsis window around the current page. `pageCount` is required. `previousLabel` and `nextLabel` override the accessible control names and default visible labels; `previousIcon` and `nextIcon` replace the visible direction labels with caller icons while keeping those names. It renders a nav named Pagination, marks the current page with `aria-current`, reports moves through `onPageChange`, and wraps intrinsically when the available width is narrow.',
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
    '`siblingCount` sets how many pages show on each side of the current page: two here instead of the default one. The story uses the full available width, so the controls stay on one line whenever the canvas can fit them.',
  ),
}

export const WithIcons: Story = {
  tags: ['!autodocs'],
  render: () => (
    <PaginationDemo
      initialPage={6}
      previousIcon={<IconChevronLeft aria-hidden="true" />}
      nextIcon={<IconChevronRight aria-hidden="true" />}
    />
  ),
  parameters: desc(
    '`previousIcon` and `nextIcon` replace the visible direction labels with decorative caller icons. The accessible names remain Previous and Next unless the labels are overridden.',
  ),
}

export const CustomNavigationLabels: Story = {
  render: () => <PaginationDemo initialPage={6} previousLabel="Earlier page" nextLabel="Later page" />,
  parameters: desc(
    'The Previous and Next control names can be overridden independently per pagination control; long localized labels wrap inside the control instead of forcing horizontal page overflow.',
  ),
}

export const LongLocalizedLabels: Story = {
  tags: ['!autodocs'],
  render: () => (
    <PaginationDemo initialPage={6} previousLabel="Vorherige Seite" nextLabel="Nächste Seite mit einem langen Namen" />
  ),
  parameters: desc(
    'Long translated direction labels keep their full accessible names and wrap inside the flex-wrap navigator on narrow screens while fitting on one line when space permits.',
  ),
}

export const MixedDirections: Story = {
  tags: ['!autodocs'],
  render: () => (
    <PaginationDemo initialPage={6} previousIcon={<IconChevronLeft aria-hidden="true" />} nextLabel="Nächste Seite" />
  ),
  parameters: desc(
    'An icon can replace one direction while the other keeps its visible label; the navigator still groups each ellipsis with its following page.',
  ),
}

export const Uncontrolled: Story = {
  render: () => <Pagination defaultPage={5} pageCount={12} />,
  parameters: desc('Without `page` the navigator owns its state and starts at `defaultPage`.'),
}
