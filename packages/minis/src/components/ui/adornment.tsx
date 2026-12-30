import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'

type ControlSize = 'sm' | 'md' | 'lg'

const adornedRecipe = defineVariants({
  slots: {
    field: '',
    before: 'inline-flex items-center',
    after: 'inline-flex items-center',
    pad: '',
  },
  variants: {
    layout: {
      inset: {
        field: 'relative block w-full min-w-0',
        before: 'absolute text-muted-foreground',
        after: 'absolute text-muted-foreground',
      },
      inline: {
        field: 'flex w-full items-center gap-space-2',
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
    padEndDouble: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    {
      layout: 'inset',
      size: 'sm',
      class: {
        before: 'start-padding-control-sm',
        after: 'end-padding-control-sm',
      },
    },
    {
      layout: 'inset',
      size: 'md',
      class: {
        before: 'start-padding-control-md',
        after: 'end-padding-control-md',
      },
    },
    {
      layout: 'inset',
      size: 'lg',
      class: {
        before: 'start-padding-control-lg',
        after: 'end-padding-control-lg',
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
        before: 'top-padding-control-sm',
        after: 'top-padding-control-sm',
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
    {
      padEndDouble: true,
      size: 'sm',
      class: {
        pad: 'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm)+var(--minis-gap-control-sm))]',
      },
    },
    {
      padEndDouble: true,
      size: 'md',
      class: {
        pad: 'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
      },
    },
    {
      padEndDouble: true,
      size: 'lg',
      class: {
        pad: 'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg)+var(--minis-gap-control-lg))]',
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
    padEndDouble: false,
  },
})

const adornedVariants = tv(adornedRecipe)

function resolveSize(size: ControlSize | null | undefined): ControlSize {
  return size ?? adornedRecipe.defaultVariants.size
}

function adornedPad(size: ControlSize | null | undefined, before: boolean, after: boolean, doubleEnd = false) {
  return adornedVariants({
    size: resolveSize(size),
    padStart: before,
    padEnd: after,
    padEndDouble: after && doubleEnd,
  }).pad()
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
  /** Element used for the field wrapper; defaults to a span. */
  fieldElement?: 'span' | 'div'
  /** Extra attributes forwarded to the field wrapper. */
  fieldProps?: Omit<ComponentProps<'div'>, 'className' | 'children' | 'data-slot'>
  children: ReactNode
}

/**
 * Wraps a control with its `before` and `after` adornment slots and renders the
 * shared `<slot>-field` / `<slot>-before` / `<slot>-after` markup. `inset` keeps
 * the control full-width with absolutely positioned adornments over its padding;
 * `inline` lays the control out in a row between the two slots. The wrapper stays mounted across decoration changes.
 */
function Adorned({
  slot,
  fieldSlot,
  layout,
  size,
  before,
  after,
  align,
  className,
  fieldElement = 'span',
  fieldProps,
  children,
}: AdornedProps) {
  const options = { layout, size: resolveSize(size), align: align ?? 'center' }
  const fieldSlots = adornedVariants(options)
  const beforeSlots = adornedVariants({ ...options, side: 'before', interactive: false })
  const afterSlots = adornedVariants({ ...options, side: 'after', interactive: layout === 'inset' })
  const fieldClassName = fieldSlots.field({ className })
  const content = (
    <>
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
    </>
  )

  if (fieldElement === 'div') {
    return (
      <div {...fieldProps} data-slot={fieldSlot ?? `${slot}-field`} className={fieldClassName}>
        {content}
      </div>
    )
  }
  return (
    <span data-slot={fieldSlot ?? `${slot}-field`} className={fieldClassName}>
      {content}
    </span>
  )
}

export { Adorned, adornedPad }
export type { AdornedProps, ControlSize }
