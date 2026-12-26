import { createContext, useContext, useLayoutEffect } from 'react'
import type { AriaAttributes } from 'react'

type FieldControl = Pick<AriaAttributes, 'aria-describedby' | 'aria-invalid'> & { id?: string }

type FieldState = {
  id: string
  horizontal: boolean
  group: boolean
  setGroup: (group: boolean) => void
  labelId?: string
  setLabelId: (id?: string) => void
  describedBy?: string
  invalid: boolean
}

const FieldContext = createContext<FieldState | null>(null)

function fieldControlProps(props: FieldControl, field: FieldState): FieldControl {
  const describedBy = props['aria-describedby']
  return {
    id: props.id ?? field.id,
    'aria-describedby':
      describedBy &&
      field.describedBy &&
      describedBy !== field.describedBy &&
      !describedBy.endsWith(' ' + field.describedBy)
        ? `${describedBy} ${field.describedBy}`
        : describedBy || field.describedBy,
    'aria-invalid': field.invalid || props['aria-invalid'],
  }
}

function useFieldControl<T extends FieldControl>(props: T): T {
  const field = useContext(FieldContext)
  return field ? { ...props, ...fieldControlProps(props, field) } : props
}

function useFieldGroup(props: AriaAttributes) {
  const field = useContext(FieldContext)
  const setGroup = field?.setGroup
  useLayoutEffect(() => {
    if (!setGroup) return
    setGroup(true)
    return () => setGroup(false)
  }, [setGroup])
  return props['aria-labelledby'] ?? (props['aria-label'] == null ? field?.labelId : undefined)
}

export { useFieldGroup, FieldContext, fieldControlProps, useFieldControl }
export type { FieldControl }
