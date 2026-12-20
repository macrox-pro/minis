import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const snackbarVariants = tv({
  base: 'inline-flex min-h-control-md items-center rounded-surface bg-foreground px-(--minis-padding-control-md) py-(--minis-padding-control-sm) text-background',
})

type SnackbarProps = ComponentProps<'div'>

function Snackbar({ className, ...props }: SnackbarProps) {
  return <div data-slot="snackbar" className={snackbarVariants({ className })} {...props} />
}

export { Snackbar, snackbarVariants }
export type { SnackbarProps }
