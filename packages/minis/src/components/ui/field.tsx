import type { ComponentProps, ReactNode } from 'react'
import { cloneElement, Fragment, isValidElement, useId, useState } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { hasContent } from '../../lib/has-content'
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
    checker:
      'grid grid-cols-[auto_minmax(0,1fr)] items-center gap-space-2 [&>[data-slot=label]]:col-start-2 [&>[data-slot=label]]:row-start-1',
    copy: 'col-start-2 flex min-w-0 flex-col gap-space-2',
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
  const [group, setGroup] = useState(false)
  const [labelId, setLabelId] = useState<string>()
  const child =
    isValidElement<FieldControl>(children) &&
    children.type !== Fragment &&
    (typeof children.type !== 'string' ||
      ['input', 'textarea', 'select', 'button', 'meter', 'output', 'progress'].includes(children.type))
      ? children
      : null
  const hasError = hasContent(error)
  const hasLabel = hasContent(label)
  const hasDescription = hasContent(description)
  const childId = child?.props.id ?? `${id}-control`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const slots = fieldSlotVariants()
  const horizontal = orientation === 'horizontal'
  const describedBy = [hasDescription && descriptionId, hasError && errorId].filter(Boolean).join(' ') || undefined
  const field = { group, setGroup, labelId, setLabelId, id: childId, horizontal, describedBy, invalid: hasError }
  // Keep support for a single native or third-party child that forwards props.
  // Composed controls receive their attributes through context instead.
  let control = children
  if (child && (hasLabel || hasDescription || hasError)) {
    control = cloneElement(child, fieldControlProps(child.props, field))
  }

  const labelNode = hasLabel ? (
    <Label htmlFor={childId} weight={horizontal ? '3' : '2'} data-slot="field-label">
      {label}
    </Label>
  ) : null
  const messages = (
    <>
      {hasDescription ? (
        <Caption Component="p" id={descriptionId} className={slots.description()} data-slot="field-description">
          {description}
        </Caption>
      ) : null}
      {hasError ? (
        <Caption Component="p" id={errorId} className={slots.error()} data-slot="field-error">
          {error}
        </Caption>
      ) : null}
    </>
  )

  return (
    <FieldContext value={field}>
      <div data-slot="field" className={fieldVariants({ className })} {...props}>
        <div
          data-slot={horizontal ? 'field-checker' : 'field-content'}
          className={horizontal ? slots.checker() : 'contents'}
        >
          {!horizontal && labelNode}
          {control}
          {horizontal && (labelNode || hasDescription || hasError) ? (
            <div data-slot="field-copy" className={slots.copy()}>
              {labelNode}
              {messages}
            </div>
          ) : null}
          {!horizontal && messages}
        </div>
      </div>
    </FieldContext>
  )
}

export { Field, fieldVariants }
export type { FieldProps }
