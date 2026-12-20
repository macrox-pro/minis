import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'

import { tv } from '../../lib/cn'

const cellVariants = tv({
  base: 'flex min-h-control-lg w-full items-center gap-(--minis-gap-control-md) border-b border-border px-(--minis-padding-control-md) text-left text-(length:--minis-font-size-text) leading-(--minis-line-height-text)',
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
        <span data-slot="cell-before" className="shrink-0">
          {before}
        </span>
      ) : null}
      <span data-slot="cell-content" className="flex min-w-0 flex-1 flex-col">
        <span data-slot="cell-title">{children}</span>
        {subtitle != null ? (
          <span
            data-slot="cell-subtitle"
            className="text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) text-muted-foreground"
          >
            {subtitle}
          </span>
        ) : null}
      </span>
      {after != null ? (
        <span data-slot="cell-after" className="shrink-0">
          {after}
        </span>
      ) : null}
    </div>
  )
}

export { Cell, cellVariants }
export type { CellProps }
