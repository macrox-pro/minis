import { useContext, useLayoutEffect, useId } from 'react'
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

function Label({ id, weight, className, htmlFor, ...props }: LabelProps) {
  const field = useContext(FieldContext)
  const generated = useId()
  const labelId = id ?? (field ? generated : undefined)
  const setLabelId = field?.setLabelId
  useLayoutEffect(() => {
    if (!setLabelId) return
    setLabelId(labelId)
    return () => setLabelId(undefined)
  }, [labelId, setLabelId])
  const defaultWeight = field && !field.horizontal ? '2' : '3'
  return (
    <label
      data-slot="label"
      id={labelId}
      htmlFor={field?.group ? undefined : (htmlFor ?? field?.id)}
      className={labelVariants({ weight: weight ?? defaultWeight, className })}
      {...props}
    />
  )
}

export { Label, labelVariants }
export type { LabelProps }
