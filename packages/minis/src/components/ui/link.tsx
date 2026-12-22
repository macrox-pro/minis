import type { ComponentProps, ReactNode } from 'react'

import { cn, tv } from '../../lib/cn'

const linkVariants = tv({
  base: 'text-link underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring',
})

/**
 * A text link with optional `before` and `after` slots on a native anchor.
 */
type LinkProps = ComponentProps<'a'> & {
  before?: ReactNode
  after?: ReactNode
}

function Link({ className, before, after, children, ...props }: LinkProps) {
  const adorned = before != null || after != null

  return (
    <a
      data-slot="link"
      className={linkVariants({
        className: cn(
          className,
          adorned ? 'inline-flex items-center gap-(--minis-space-2) [&_svg]:size-icon-sm' : undefined,
        ),
      })}
      {...props}
    >
      {before != null ? <span data-slot="link-before">{before}</span> : null}
      {children}
      {after != null ? <span data-slot="link-after">{after}</span> : null}
    </a>
  )
}

export { Link, linkVariants }
export type { LinkProps }
