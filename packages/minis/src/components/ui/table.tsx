import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tableVariants = tv({
  base: 'w-full caption-bottom overflow-x-auto text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) [&_caption]:mt-2 [&_caption]:text-muted-foreground [&_td]:border-b [&_td]:border-border [&_td]:p-(--minis-padding-control-sm) [&_th]:border-b [&_th]:border-border [&_th]:p-(--minis-padding-control-sm) [&_th]:text-left [&_th]:font-(weight:--minis-font-weight-2)',
})

type TableProps = ComponentProps<'table'>

function Table({ className, ...props }: TableProps) {
  return <table data-slot="table" className={tableVariants({ className })} {...props} />
}

export { Table, tableVariants }
export type { TableProps }
