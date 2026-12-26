import { useContext } from 'react'
import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

import { FieldContext } from './field-context'

const labelVariants = tv({
  base: 'min-w-0 text-size-subheadline-1 leading-subheadline-1 [overflow-wrap:anywhere]',
  variants: {
    weight: { '1': 'font-weight-1', '2': 'font-weight-2', '3': 'font-weight-3' },
  },
  defaultVariants: { weight: '3' },
})

type LabelProps = ComponentProps<'label'> & VariantProps<typeof labelVariants>

function Label({ weight, className, htmlFor, ...props }: LabelProps) {
  const field = useContext(FieldContext)
  const defaultWeight = field && !field.horizontal ? '2' : '3'
  return (
    <label
      data-slot="label"
      htmlFor={htmlFor ?? field?.id}
      className={labelVariants({ weight: weight ?? defaultWeight, className })}
      {...props}
    />
  )
}

export { Label, labelVariants }
export type { LabelProps }
