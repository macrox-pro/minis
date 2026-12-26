import { createContext, useContext } from 'react'
import type { AriaAttributes } from 'react'

type FieldControl = Pick<AriaAttributes, 'aria-describedby' | 'aria-invalid'> & { id?: string }

type FieldState = {
  id: string
  horizontal: boolean
  describedBy?: string
  invalid: boolean
}

const FieldContext = createContext<FieldState | null>(null)

function fieldControlProps(props: FieldControl, field: FieldState): FieldControl {
  const describedBy = props['aria-describedby']
  return {
    id: props.id ?? field.id,
    'aria-describedby':
      describedBy && field.describedBy ? `${describedBy} ${field.describedBy}` : describedBy || field.describedBy,
    'aria-invalid': field.invalid || props['aria-invalid'],
  }
}

function useFieldControl<T extends FieldControl>(props: T): T {
  const field = useContext(FieldContext)
  return field ? { ...props, ...fieldControlProps(props, field) } : props
}

export { FieldContext, fieldControlProps, useFieldControl }
export type { FieldControl }
