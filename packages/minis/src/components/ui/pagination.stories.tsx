import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Pagination } from './pagination'

function PaginationDemo() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />
}

const meta: Meta<typeof Pagination> = {
  title: 'Navigation/Pagination',
  component: Pagination,
}

export default meta

type Story = StoryObj<typeof Pagination>

export const Default: Story = {
  render: () => <PaginationDemo />,
}
