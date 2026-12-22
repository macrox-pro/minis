import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

type ControlSize = 'sm' | 'md' | 'lg'

const padStart = {
  sm: 'ps-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
  md: 'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
  lg: 'ps-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
} as const

const padEnd = {
  sm: 'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
  md: 'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
  lg: 'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
} as const

const insetStart = {
  sm: 'left-(--minis-padding-control-sm)',
  md: 'left-(--minis-padding-control-md)',
  lg: 'left-(--minis-padding-control-lg)',
} as const

const insetEnd = {
  sm: 'right-(--minis-padding-control-sm)',
  md: 'right-(--minis-padding-control-md)',
  lg: 'right-(--minis-padding-control-lg)',
} as const

const iconSize = {
  sm: '[&_svg]:size-icon-sm',
  md: '[&_svg]:size-icon-md',
  lg: '[&_svg]:size-icon-lg',
} as const

function resolveSize(size: ControlSize | null | undefined): ControlSize {
  return size ?? 'md'
}

function adornedPad(size: ControlSize | null | undefined, before: boolean, after: boolean) {
  const step = resolveSize(size)
  return cn(before ? padStart[step] : undefined, after ? padEnd[step] : undefined)
}

function adornmentClass(size: ControlSize | null | undefined, side: 'before' | 'after', align: 'center' | 'start') {
  const step = resolveSize(size)
  return cn(
    'absolute text-muted-foreground',
    iconSize[step],
    side === 'before' ? insetStart[step] : insetEnd[step],
    side === 'before'
      ? 'pointer-events-none'
      : 'pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto',
    align === 'center' ? 'top-1/2 -translate-y-1/2' : 'top-(--minis-padding-control-sm)',
  )
}

interface AdornedProps {
  slot: string
  fieldSlot?: string
  layout: 'inset' | 'inline'
  size?: ControlSize | null
  before?: ReactNode
  after?: ReactNode
  align?: 'center' | 'start'
  className?: string
  children: ReactNode
}

/**
 * Wraps a control with its `before` and `after` adornment slots and renders the
 * shared `<slot>-field` / `<slot>-before` / `<slot>-after` markup. `inset` keeps
 * the control full-width with absolutely positioned adornments over its padding;
 * `inline` lays the control out in a row between the two slots. Returns the
 * children unchanged when neither slot is set.
 */
function Adorned({ slot, fieldSlot, layout, size, before, after, align, className, children }: AdornedProps) {
  if (before == null && after == null) return children

  const fieldClassName =
    layout === 'inset' ? 'relative block w-full' : cn('flex w-full items-center gap-(--minis-space-2)', className)
  const slotClassName =
    layout === 'inset'
      ? adornmentClass(size, 'before', align ?? 'center')
      : cn('shrink-0 text-muted-foreground', iconSize[resolveSize(size)])

  return (
    <span data-slot={fieldSlot ?? `${slot}-field`} className={fieldClassName}>
      {before != null ? (
        <span data-slot={`${slot}-before`} className={slotClassName}>
          {before}
        </span>
      ) : null}
      {children}
      {after != null ? (
        <span
          data-slot={`${slot}-after`}
          className={
            layout === 'inset'
              ? adornmentClass(size, 'after', align ?? 'center')
              : cn('shrink-0 text-muted-foreground', iconSize[resolveSize(size)])
          }
        >
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Adorned, adornedPad, adornmentClass, iconSize }
export type { AdornedProps, ControlSize }
