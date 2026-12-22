import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Caption } from './caption'

const cellVariants = tv({
  base: 'flex min-h-control-lg w-full items-center gap-(--minis-space-2) border-b border-border px-(--minis-space-4) text-left text-(length:--minis-font-size-text) leading-(--minis-line-height-text)',
  variants: {
    selected: {
      true: 'bg-secondary',
      false: '',
    },
    pressable: {
      true: 'cursor-pointer hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring active:brightness-(--minis-pressed-brightness)',
      false: '',
    },
  },
  defaultVariants: { selected: false, pressable: false },
})

const cellRecipe = defineVariants({
  slots: {
    before: 'shrink-0',
    content: 'flex min-w-0 flex-1 flex-col',
    after: 'shrink-0',
    subtitle: 'text-muted-foreground',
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
}

function Cell({
  before,
  after,
  subtitle,
  selected = false,
  className,
  children,
  onClick,
  onKeyDown,
  ...props
}: CellProps) {
  const pressable = onClick != null
  const slots = cellSlotVariants()

  return (
    <div
      data-slot="cell"
      role={pressable ? 'button' : undefined}
      tabIndex={pressable ? 0 : undefined}
      aria-pressed={pressable ? selected : undefined}
      className={cellVariants({ selected, pressable, className })}
      {...props}
      onClick={onClick}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        if (!pressable) return
        if (event.key === 'Enter' || event.key === ' ') {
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
          <span data-slot="cell-subtitle">
            <Caption className={slots.subtitle()}>{subtitle}</Caption>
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
