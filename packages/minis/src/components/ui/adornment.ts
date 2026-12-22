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

export { adornedPad, adornmentClass, iconSize }
export type { ControlSize }
