import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Pagination } from './pagination'

function PaginationDemo() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />
}

const meta: Meta<typeof PaginationDemo> = {
  title: 'Navigation/Pagination',
  component: PaginationDemo,
}

export default meta

type Story = StoryObj<typeof PaginationDemo>

export const Default: Story = {}
