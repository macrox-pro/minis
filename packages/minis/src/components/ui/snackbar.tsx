import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const snackbarVariants = tv({
  base: '',
})

type SnackbarProps = ComponentProps<'div'>

function Snackbar({ className, ...props }: SnackbarProps) {
  return <div data-slot="snackbar" className={snackbarVariants({ className })} {...props} />
}

export { Snackbar, snackbarVariants }
export type { SnackbarProps }
