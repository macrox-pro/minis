import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Caption } from './caption'

const cellVariants = tv({
  base: 'flex min-h-control-lg w-full items-center gap-space-4 rounded-control px-space-4 text-left text-size-body leading-text aria-disabled:opacity-disabled',
  variants: {
    selected: {
      true: 'bg-secondary',
      false: '',
    },
    pressable: {
      true: 'not-aria-disabled:cursor-pointer not-aria-disabled:hover:bg-secondary not-aria-disabled:focus-visible:ring-2 not-aria-disabled:focus-visible:ring-ring not-aria-disabled:active:brightness-pressed aria-disabled:cursor-not-allowed',
      false: '',
    },
  },
  defaultVariants: { selected: false, pressable: false },
})

const cellRecipe = defineVariants({
  slots: {
    before: 'flex shrink-0 items-center justify-center',
    content: 'flex min-w-0 flex-1 flex-col',
    after: 'flex shrink-0 items-center justify-center',
    subtitle: 'text-size-caption-1 leading-caption-1 text-muted-foreground',
  },
})

const cellSlotVariants = tv(cellRecipe)

/**
 * One row of a List: leading and trailing slots around the main copy.
 */
type CellProps = ComponentProps<'div'> & {
  before?: ReactNode
  after?: ReactNode
  subtitle?: ReactNode
  selected?: boolean
  /**
   * Disables the row visually and semantically. `aria-disabled` describes the
   * whole subtree, so callers must also disable any nested controls.
   */
  disabled?: boolean
}

function Cell({
  before,
  after,
  subtitle,
  selected = false,
  disabled = false,
  'aria-disabled': ariaDisabled,
  className,
  children,
  onClick,
  onKeyDown,
  ...props
}: CellProps) {
  const pressable = onClick != null
  const isDisabled = disabled === true || ariaDisabled === true || ariaDisabled === 'true'
  const ariaDisabledValue = isDisabled ? true : ariaDisabled
  const slots = cellSlotVariants()

  return (
    <div
      data-slot="cell"
      role={pressable ? 'button' : undefined}
      tabIndex={pressable ? (isDisabled ? -1 : 0) : undefined}
      aria-pressed={pressable ? selected : undefined}
      className={cellVariants({ selected, pressable, className })}
      {...props}
      aria-disabled={ariaDisabledValue}
      onClick={
        pressable
          ? (event) => {
              if (isDisabled) return
              const target = event.target
              if (target instanceof Element && target !== event.currentTarget) {
                const nested = target.closest(
                  'button, input, select, textarea, label, a[href], [role="button"], [contenteditable="true"]',
                )
                if (nested && nested !== event.currentTarget) return
              }
              if (!event.defaultPrevented) onClick(event)
            }
          : undefined
      }
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !pressable || isDisabled) return
        if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
    >
      {before != null ? (
        <span data-slot="cell-before" className={slots.before()}>
          {before}
        </span>
      ) : null}
      <span data-slot="cell-content" className={slots.content()}>
        <span data-slot="cell-title">{children}</span>
        {subtitle != null ? (
          <span data-slot="cell-subtitle" className={slots.subtitle()}>
            <Caption>{subtitle}</Caption>
          </span>
        ) : null}
      </span>
      {after != null ? (
        <span data-slot="cell-after" className={slots.after()}>
          {after}
        </span>
      ) : null}
    </div>
  )
}

export { Cell, cellVariants }
export type { CellProps }
