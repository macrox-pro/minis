import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tableVariants = tv({
  base: 'w-full caption-bottom text-size-body leading-text font-weight-3 [&_caption]:mt-space-2 [&_caption]:text-muted-foreground [&_td:not([data-slot])]:border-b [&_td:not([data-slot])]:border-border [&_td:not([data-slot])]:p-space-3 [&_th:not([data-slot])]:border-b [&_th:not([data-slot])]:border-border [&_th:not([data-slot])]:p-space-3 [&_th:not([data-slot])]:text-left [&_th:not([data-slot])]:font-weight-2',
})

type TableProps = ComponentProps<'table'>

function Table({ className, ...props }: TableProps) {
  return <table data-slot="table" className={tableVariants({ className })} {...props} />
}

export { Table, tableVariants }
export type { TableProps }
