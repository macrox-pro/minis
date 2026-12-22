import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cloneElement, isValidElement, useId } from 'react'

import { tv } from '../../lib/cn'
import { Caption } from './caption'
import { Checkbox } from './checkbox'
import { Radio } from './radio'
import { Switch } from './switch'

const fieldVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm)',
  variants: {
    checker: {
      true: '',
      false: '',
    },
  },
  defaultVariants: { checker: false },
})

type FieldProps = ComponentProps<'div'> & {
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
}

function isChecker(child: ReactNode): child is ReactElement {
  return isValidElement(child) && (child.type === Checkbox || child.type === Radio || child.type === Switch)
}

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

  const copy = (
    <>
      {label != null ? (
        <label data-slot="field-label" htmlFor={childId}>
          {label}
        </label>
      ) : null}
      {description != null ? (
        <Caption Component="p" id={descriptionId} className="text-muted-foreground" data-slot="field-description">
          {description}
        </Caption>
      ) : null}
      {error != null ? (
        <Caption Component="p" id={errorId} className="text-destructive" data-slot="field-error">
          {error}
        </Caption>
      ) : null}
    </>
  )

  return (
    <div data-slot="field" className={fieldVariants({ checker, className })} {...props}>
      {checker ? (
        <div data-slot="field-checker" className="flex items-start gap-(--minis-gap-control-sm)">
          {control}
          <div data-slot="field-copy" className="flex min-w-0 flex-1 flex-col gap-(--minis-gap-control-sm)">
            {copy}
          </div>
        </div>
      ) : (
        <>
          {label != null ? (
            <label data-slot="field-label" htmlFor={childId}>
              {label}
            </label>
          ) : null}
          {control}
          {description != null ? (
            <Caption data-slot="field-description" Component="p" id={descriptionId} className="text-muted-foreground">
              {description}
            </Caption>
          ) : null}
          {error != null ? (
            <Caption data-slot="field-error" Component="p" id={errorId} className="text-destructive">
              {error}
            </Caption>
          ) : null}
        </>
      )}
    </div>
  )
}

export { Field, fieldVariants }
export type { FieldProps }
