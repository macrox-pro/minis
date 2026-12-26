import type { ComponentProps, ReactNode } from 'react'
import { cloneElement, isValidElement, useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Caption } from './caption'
import { Checkbox } from './checkbox'
import { Radio } from './radio'
import { Subheadline } from './subheadline'
import { Switch } from './switch'

const fieldVariants = tv({
  base: 'flex flex-col gap-space-2',
})

const fieldRecipe = defineVariants({
  slots: {
    description: 'text-muted-foreground',
    error: 'text-destructive',
    checker: 'flex items-center gap-space-2',
    copy: 'flex min-w-0 flex-1 flex-col gap-space-2',
  },
})

const fieldSlotVariants = tv(fieldRecipe)

type FieldProps = ComponentProps<'div'> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
}

type ControlProps = Pick<ComponentProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>

/**
 * Associates a `label`, `description`, and `error` with its single control
 * child. The control keeps its `id` (or receives a generated one) and gains
 * `aria-describedby` and `aria-invalid`. `Checkbox`, `Radio`, and `Switch`
 * render to the right of the copy; every other control renders under the
 * label. The label carries the subheadline typography tokens.
 */
function Field({ label, description, error, className, children, ...props }: FieldProps) {
  const id = useId()
  const child = isValidElement<ControlProps>(children) ? children : null
  // TODO: Need flexible detection!!! And add configuration it later
  const checker = child?.type === Checkbox || child?.type === Radio || child?.type === Switch
  const childId = child?.props.id ?? `${id}-control`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const slots = fieldSlotVariants()

  let control = children
  if (child && (label != null || description != null || error != null)) {
    const describedBy = [
      child.props['aria-describedby'],
      description != null ? descriptionId : null,
      error != null ? errorId : null,
    ]
      .filter(Boolean)
      .join(' ')
    control = cloneElement(child, {
      id: childId,
      'aria-describedby': describedBy || undefined,
      'aria-invalid': error != null ? true : child.props['aria-invalid'],
    })
  }

  const labelNode =
    label != null ? (
      <Subheadline
        Component="label"
        weight={checker ? '3' : '2'}
        plain={false}
        data-slot="field-label"
        {...{ htmlFor: childId }}
      >
        {label}
      </Subheadline>
    ) : null
  const descriptionNode =
    description != null ? (
      <Caption Component="p" id={descriptionId} className={slots.description()} data-slot="field-description">
        {description}
      </Caption>
    ) : null
  const errorNode =
    error != null ? (
      <Caption Component="p" id={errorId} className={slots.error()} data-slot="field-error">
        {error}
      </Caption>
    ) : null

  return (
    <div data-slot="field" className={fieldVariants({ className })} {...props}>
      {checker ? (
        <div data-slot="field-checker" className={slots.checker()}>
          {control}
          <div data-slot="field-copy" className={slots.copy()}>
            {labelNode}
            {descriptionNode}
            {errorNode}
          </div>
        </div>
      ) : (
        <>
          {labelNode}
          {control}
          {descriptionNode}
          {errorNode}
        </>
      )}
    </div>
  )
}

export { Field, fieldVariants }
export type { FieldProps }
