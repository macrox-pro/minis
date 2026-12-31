import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tableFooterVariants = tv({
  base: 'border-t border-border bg-secondary text-foreground',
})

/**
 * A native `tfoot` summary row styled on the secondary surface with a top
 * border. Compose footer cells natively (`th scope="row"` and `td`); keep
 * muted text off the secondary surface where contrast is insufficient.
 */
type TableFooterProps = ComponentProps<'tfoot'>

function TableFooter({ className, ...props }: TableFooterProps) {
  return <tfoot data-slot="table-footer" className={tableFooterVariants({ className })} {...props} />
}

export { TableFooter, tableFooterVariants }
export type { TableFooterProps }
