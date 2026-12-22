import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cloneElement, isValidElement, useId } from 'react'

import { tv } from '../../lib/cn'
import { Caption } from './caption'
import { Checkbox } from './checkbox'
import { Radio } from './radio'
import { Switch } from './switch'

const fieldVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2)',
})

type FieldProps = ComponentProps<'div'> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
}

function isChecker(child: ReactNode): child is ReactElement {
  return isValidElement(child) && (child.type === Checkbox || child.type === Radio || child.type === Switch)
}

/**
 * Associates a `label`, `description`, and `error` with its single control
 * child. The control keeps its `id` (or receives a generated one) and gains
 * `aria-describedby` and `aria-invalid`. `Checkbox`, `Radio`, and `Switch`
 * render to the right of the copy; every other control renders under the
 * label. The label carries the subheadline typography tokens.
 */
function Field({ label, description, error, className, children, ...props }: FieldProps) {
  const id = useId()
  const controlId = `${id}-control`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const describedBy = [description != null ? descriptionId : null, error != null ? errorId : null]
    .filter(Boolean)
    .join(' ')
  const checker = isChecker(children)

  const childId = isValidElement(children) ? ((children.props as { id?: string }).id ?? controlId) : controlId
  const control =
    isValidElement(children) && (label != null || description != null || error != null)
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          id: childId,
          'aria-describedby': describedBy.length > 0 ? describedBy : undefined,
          'aria-invalid': error != null ? true : undefined,
        })
      : children

  const labelNode =
    label != null ? (
      <label
        data-slot="field-label"
        htmlFor={childId}
        className="text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) font-(weight:--minis-font-weight-2)"
      >
        {label}
      </label>
    ) : null
  const descriptionNode =
    description != null ? (
      <Caption Component="p" id={descriptionId} className="text-muted-foreground" data-slot="field-description">
        {description}
      </Caption>
    ) : null
  const errorNode =
    error != null ? (
      <Caption Component="p" id={errorId} className="text-destructive" data-slot="field-error">
        {error}
      </Caption>
    ) : null

  return (
    <div data-slot="field" className={fieldVariants({ className })} {...props}>
      {checker ? (
        <div data-slot="field-checker" className="flex items-start gap-(--minis-space-2)">
          {control}
          <div data-slot="field-copy" className="flex min-w-0 flex-1 flex-col gap-(--minis-space-2)">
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
