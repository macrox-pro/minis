import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const paginationVariants = tv({
  base: '',
})

type PaginationProps = ComponentProps<'nav'>

function Pagination({ className, ...props }: PaginationProps) {
  return <nav data-slot="pagination" className={paginationVariants({ className })} {...props} />
}

export { Pagination, paginationVariants }
export type { PaginationProps }
