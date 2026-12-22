import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { iconSize } from './adornment'

const tagVariants = tv({
  base: 'inline-flex items-center rounded-control border border-border bg-background px-(--minis-padding-control-sm) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) font-(weight:--minis-font-weight-2) text-foreground',
  variants: {
    size: {
      sm: 'h-control-sm',
      md: 'h-control-md',
      lg: 'h-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type TagProps = ComponentProps<'span'> &
  VariantProps<typeof tagVariants> & {
    before?: ReactNode
    after?: ReactNode
  }

function Tag({ size, className, before, after, children, ...props }: TagProps) {
  const adorned = before != null || after != null
  const step = size ?? 'md'
  const gapBySize = {
    sm: 'gap-(--minis-gap-control-sm)',
    md: 'gap-(--minis-gap-control-md)',
    lg: 'gap-(--minis-gap-control-lg)',
  } as const

  return (
    <span
      data-slot="tag"
      className={tagVariants({
        size,
        className: cn(className, adorned ? `${gapBySize[step]} ${iconSize[step]}` : undefined),
      })}
      {...props}
    >
      {before != null ? <span data-slot="tag-before">{before}</span> : null}
      {children}
      {after != null ? <span data-slot="tag-after">{after}</span> : null}
    </span>
  )
}

export { Tag, tagVariants }
export type { TagProps }
