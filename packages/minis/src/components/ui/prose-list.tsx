import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const proseListVariants = tv({
  base: 'my-0 ps-(--minis-space-6) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) [&_li]:my-(--minis-space-1)',
  variants: {
    ordered: {
      true: 'list-decimal',
      false: 'list-disc',
    },
  },
  defaultVariants: { ordered: false },
})

/**
 * An article list role for Prose with its own list rhythm.
 */
type ProseListProps = Omit<ComponentProps<'ul'>, 'ref'> &
  VariantProps<typeof proseListVariants> & {
    ref?: ComponentProps<'ul'>['ref'] | ComponentProps<'ol'>['ref']
  }

function ProseList({ ordered = false, className, ref, ...props }: ProseListProps) {
  const classes = proseListVariants({ ordered, className })
  if (ordered) {
    return (
      <ol
        data-slot="prose-list"
        className={classes}
        ref={ref as ComponentProps<'ol'>['ref']}
        {...(props as ComponentProps<'ol'>)}
      />
    )
  }
  return <ul data-slot="prose-list" className={classes} ref={ref as ComponentProps<'ul'>['ref']} {...props} />
}

export { ProseList, proseListVariants }
export type { ProseListProps }
