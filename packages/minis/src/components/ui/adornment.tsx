import type { ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'

type ControlSize = 'sm' | 'md' | 'lg'

const adornedRecipe = defineVariants({
  slots: {
    field: '',
    before: '',
    after: '',
    pad: '',
  },
  variants: {
    layout: {
      inset: {
        field: 'relative block w-full',
        before: 'absolute text-muted-foreground',
        after: 'absolute text-muted-foreground',
      },
      inline: {
        field: 'flex w-full items-center gap-(--minis-space-2)',
        before: 'shrink-0 text-muted-foreground',
        after: 'shrink-0 text-muted-foreground',
      },
    },
    size: {
      sm: {
        before: '[&_svg]:size-icon-sm',
        after: '[&_svg]:size-icon-sm',
      },
      md: {
        before: '[&_svg]:size-icon-md',
        after: '[&_svg]:size-icon-md',
      },
      lg: {
        before: '[&_svg]:size-icon-lg',
        after: '[&_svg]:size-icon-lg',
      },
    },
    side: {
      before: {},
      after: {},
    },
    align: {
      center: {},
      start: {},
    },
    interactive: {
      true: {},
      false: {},
    },
    padStart: {
      true: {},
      false: {},
    },
    padEnd: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    {
      layout: 'inset',
      size: 'sm',
      class: {
        before: 'left-(--minis-padding-control-sm)',
        after: 'right-(--minis-padding-control-sm)',
      },
    },
    {
      layout: 'inset',
      size: 'md',
      class: {
        before: 'left-(--minis-padding-control-md)',
        after: 'right-(--minis-padding-control-md)',
      },
    },
    {
      layout: 'inset',
      size: 'lg',
      class: {
        before: 'left-(--minis-padding-control-lg)',
        after: 'right-(--minis-padding-control-lg)',
      },
    },
    {
      layout: 'inset',
      interactive: false,
      class: {
        before: 'pointer-events-none',
        after: 'pointer-events-none',
      },
    },
    {
      layout: 'inset',
      interactive: true,
      class: {
        after: 'pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto',
      },
    },
    {
      layout: 'inset',
      align: 'center',
      class: {
        before: 'top-1/2 -translate-y-1/2',
        after: 'top-1/2 -translate-y-1/2',
      },
    },
    {
      layout: 'inset',
      align: 'start',
      class: {
        before: 'top-(--minis-padding-control-sm)',
        after: 'top-(--minis-padding-control-sm)',
      },
    },
    {
      padStart: true,
      size: 'sm',
      class: {
        pad: 'ps-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
      },
    },
    {
      padStart: true,
      size: 'md',
      class: {
        pad: 'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
      },
    },
    {
      padStart: true,
      size: 'lg',
      class: {
        pad: 'ps-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
      },
    },
    {
      padEnd: true,
      size: 'sm',
      class: {
        pad: 'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
      },
    },
    {
      padEnd: true,
      size: 'md',
      class: {
        pad: 'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
      },
    },
    {
      padEnd: true,
      size: 'lg',
      class: {
        pad: 'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
      },
    },
  ],
  defaultVariants: {
    layout: 'inset',
    size: 'md',
    side: 'before',
    align: 'center',
    interactive: false,
    padStart: false,
    padEnd: false,
  },
})

const adornedVariants = tv(adornedRecipe)

const iconSize = {
  sm: '[&_svg]:size-icon-sm',
  md: '[&_svg]:size-icon-md',
  lg: '[&_svg]:size-icon-lg',
} as const

function resolveSize(size: ControlSize | null | undefined): ControlSize {
  return size ?? 'md'
}

function adornedPad(size: ControlSize | null | undefined, before: boolean, after: boolean) {
  return adornedVariants({
    size: resolveSize(size),
    padStart: before,
    padEnd: after,
  }).pad()
}

function adornmentClass(size: ControlSize | null | undefined, side: 'before' | 'after', align: 'center' | 'start') {
  const slots = adornedVariants({
    layout: 'inset',
    size: resolveSize(size),
    side,
    align,
    interactive: side === 'after',
  })
  return side === 'before' ? slots.before() : slots.after()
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

  const step = resolveSize(size)
  const resolvedAlign = align ?? 'center'
  const fieldSlots = adornedVariants({ layout, size: step, align: resolvedAlign })
  const beforeSlots = adornedVariants({
    layout,
    size: step,
    side: 'before',
    align: resolvedAlign,
    interactive: false,
  })
  const afterSlots = adornedVariants({
    layout,
    size: step,
    side: 'after',
    align: resolvedAlign,
    interactive: layout === 'inset',
  })

  return (
    <span
      data-slot={fieldSlot ?? `${slot}-field`}
      className={fieldSlots.field({ className: layout === 'inline' ? className : undefined })}
    >
      {before != null ? (
        <span data-slot={`${slot}-before`} className={beforeSlots.before()}>
          {before}
        </span>
      ) : null}
      {children}
      {after != null ? (
        <span data-slot={`${slot}-after`} className={afterSlots.after()}>
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Adorned, adornedPad, adornmentClass, iconSize }
export type { AdornedProps, ControlSize }
