import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cloneElement, isValidElement, useId } from 'react'

import { tv } from '../../lib/cn'

const fieldVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm)',
})

type FieldProps = ComponentProps<'div'> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
}

function Field({ label, description, error, className, children, ...props }: FieldProps) {
  const id = useId()
  const controlId = `${id}-control`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const describedBy = [description != null ? descriptionId : null, error != null ? errorId : null]
    .filter(Boolean)
    .join(' ')

  const childId = isValidElement(children) ? ((children.props as { id?: string }).id ?? controlId) : controlId
  const control =
    isValidElement(children) && (label != null || description != null || error != null)
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          id: childId,
          'aria-describedby': describedBy.length > 0 ? describedBy : undefined,
          'aria-invalid': error != null ? true : undefined,
        })
      : children

  return (
    <div data-slot="field" className={fieldVariants({ className })} {...props}>
      {label != null ? (
        <label data-slot="field-label" htmlFor={childId}>
          {label}
        </label>
      ) : null}
      {control}
      {description != null ? (
        <p
          data-slot="field-description"
          id={descriptionId}
          className="m-0 text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-muted-foreground"
        >
          {description}
        </p>
      ) : null}
      {error != null ? (
        <p
          data-slot="field-error"
          id={errorId}
          className="m-0 text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}

export { Field, fieldVariants }
export type { FieldProps }
