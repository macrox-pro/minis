import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const fieldVariants = tv({
  base: '',
})

type FieldProps = ComponentProps<'div'>

function Field({ className, ...props }: FieldProps) {
  return <div data-slot="field" className={fieldVariants({ className })} {...props} />
}

export { Field, fieldVariants }
export type { FieldProps }
