import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import { Stack } from './stack'

const formVariants = tv({
  base: '',
})

type FormProps = ComponentProps<'form'>

function Form({ className, children, ...props }: FormProps) {
  return (
    <form data-slot="form" className={formVariants({ className })} {...props}>
      <Stack gap="lg" align="stretch">
        {children}
      </Stack>
    </form>
  )
}

export { Form, formVariants }
export type { FormProps }
