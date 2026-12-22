import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const tagVariants = tv({
  base: 'inline-flex items-center rounded-control border border-border bg-background px-(--minis-padding-control-sm) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) font-(weight:--minis-font-weight-2) text-foreground',
  variants: {
    size: {
      sm: 'h-control-sm',
      md: 'h-control-md',
      lg: 'h-control-lg',
    },
    adorned: {
      true: '',
      false: '',
    },
  },
  compoundVariants: [
    { adorned: true, size: 'sm', class: 'gap-(--minis-gap-control-sm) [&_svg]:size-icon-sm' },
    { adorned: true, size: 'md', class: 'gap-(--minis-gap-control-md) [&_svg]:size-icon-md' },
    { adorned: true, size: 'lg', class: 'gap-(--minis-gap-control-lg) [&_svg]:size-icon-lg' },
  ],
  defaultVariants: { size: 'md', adorned: false },
})

type TagProps = ComponentProps<'span'> &
  Omit<VariantProps<typeof tagVariants>, 'adorned'> & {
    before?: ReactNode
    after?: ReactNode
  }

function Tag({ size, className, before, after, children, ...props }: TagProps) {
  const adorned = before != null || after != null

  return (
    <span data-slot="tag" className={tagVariants({ size, adorned, className })} {...props}>
      {before != null ? <span data-slot="tag-before">{before}</span> : null}
      {children}
      {after != null ? <span data-slot="tag-after">{after}</span> : null}
    </span>
  )
}

export { Tag, tagVariants }
export type { TagProps }
