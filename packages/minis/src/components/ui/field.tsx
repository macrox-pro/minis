import type { ComponentProps, ReactNode } from 'react'
import { cloneElement, isValidElement, useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Caption } from './caption'
import type { FieldControl } from './field-context'
import { FieldContext, fieldControlProps } from './field-context'
import { Label } from './label'

const fieldVariants = tv({
  base: 'flex min-w-0 flex-col gap-space-2',
})

const fieldRecipe = defineVariants({
  slots: {
    description: 'min-w-0 [overflow-wrap:anywhere] text-muted-foreground',
    error: 'min-w-0 [overflow-wrap:anywhere] text-destructive',
    checker: 'flex items-center gap-space-2',
    copy: 'flex min-w-0 flex-1 flex-col gap-space-2',
  },
})

const fieldSlotVariants = tv(fieldRecipe)

type FieldProps = ComponentProps<'div'> & {
  orientation?: 'vertical' | 'horizontal'
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
}

/**
 * Associates a `label`, `description`, and `error` with its single control
 * child. The control keeps its `id` (or receives a generated one) and gains
 * `aria-describedby` and `aria-invalid`. Orientation controls the layout
 * explicitly. Composed kit controls and Label share a scoped identifier.
 */
function Field({ orientation = 'vertical', label, description, error, className, children, ...props }: FieldProps) {
  const id = useId()
  const child = isValidElement<FieldControl>(children) ? children : null
  const childId = child?.props.id ?? `${id}-control`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const slots = fieldSlotVariants()
  const horizontal = orientation === 'horizontal'
  const describedBy =
    [description != null && descriptionId, error != null && errorId].filter(Boolean).join(' ') || undefined
  const field = { id: childId, horizontal, describedBy, invalid: error != null }
  // Keep support for a single native or third-party child that forwards props.
  // Composed controls receive their attributes through context instead.
  let control = children
  if (child && (label != null || description != null || error != null)) {
    control = cloneElement(child, fieldControlProps(child.props, field))
  }

  const labelNode =
    label != null ? (
      <Label htmlFor={childId} weight={horizontal ? '3' : '2'} data-slot="field-label">
        {label}
      </Label>
    ) : null
  const messages = (
    <>
      {description != null ? (
        <Caption Component="p" id={descriptionId} className={slots.description()} data-slot="field-description">
          {description}
        </Caption>
      ) : null}
      {error != null ? (
        <Caption Component="p" id={errorId} className={slots.error()} data-slot="field-error">
          {error}
        </Caption>
      ) : null}
    </>
  )
  const composition = !child && label == null ? field : null
  return (
    <FieldContext value={composition}>
      <div data-slot="field" className={fieldVariants({ className })} {...props}>
        {horizontal ? (
          <div data-slot="field-checker" className={slots.checker()}>
            {control}
            {labelNode && (
              <div data-slot="field-copy" className={slots.copy()}>
                {labelNode}
                {messages}
              </div>
            )}
          </div>
        ) : (
          <>
            {labelNode}
            {control}
          </>
        )}
        {(!horizontal || !labelNode) && messages}
      </div>
    </FieldContext>
  )
}

export { Field, fieldVariants }
export type { FieldProps }
