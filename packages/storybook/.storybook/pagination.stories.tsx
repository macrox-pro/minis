import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button, Pagination } from '@macrox-pro/minis'
import { desc } from '../src/story'

function PaginationDemo({
  initialPage = 1,
  pageCount = 12,
  siblingCount,
  previousLabel,
  nextLabel,
}: {
  initialPage?: number
  pageCount?: number
  siblingCount?: number
  previousLabel?: string
  nextLabel?: string
}) {
  const [page, setPage] = useState(initialPage)
  return (
    <div className="flex max-w-md flex-col gap-space-2">
      <Pagination
        page={page}
        pageCount={pageCount}
        siblingCount={siblingCount}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        onPageChange={setPage}
      />
      <p className="m-0 text-muted-foreground">Page: {page}</p>
    </div>
  )
}

const meta: Meta<typeof Pagination> = {
  parameters: {
    docs: {
      description: {
        component:
          'Pagination is a page navigator with Previous and Next buttons, numbered pages, and an ellipsis window around the current page. `previousLabel` and `nextLabel` override the navigation button names. It renders a nav named Pagination, marks the current page with `aria-current`, and reports moves through `onPageChange`. Without `pageCount` it renders caller children instead.',
      },
    },
  },
  title: 'Navigation/Pagination',
  component: Pagination,
  argTypes: {
    pageCount: { control: 'number' },
    siblingCount: { control: 'number' },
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
    '`siblingCount` sets how many pages show on each side of the current page: two here instead of the default one.',
  ),
}

export const CustomNavigationLabels: Story = {
  render: () => <PaginationDemo initialPage={6} previousLabel="Earlier page" nextLabel="Later page" />,
  parameters: desc('The Previous and Next button names can be overridden independently per pagination control.'),
}

export const Uncontrolled: Story = {
  render: () => (
    <div className="max-w-md">
      <Pagination defaultPage={5} pageCount={12} />
    </div>
  ),
  parameters: desc('Without `page` the navigator owns its state and starts at `defaultPage`.'),
}

export const WithoutPageCount: Story = {
  render: () => (
    <div className="max-w-md">
      <Pagination>
        <Button size="sm" variant="secondary">
          Load more
        </Button>
      </Pagination>
    </div>
  ),
  parameters: desc('Without `pageCount` the nav renders the caller children, so another navigator can take its place.'),
}
